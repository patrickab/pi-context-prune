/**
 * Unpruned tool-call count reminder.
 *
 * Used only in `agentic-auto` mode. Appends a tiny `<pruner-note>` line to a
 * few `ToolResultMessage`s, telling the model how many tool-call results have
 * not been summarized yet, so it calls `context_prune` at a sensible cadence.
 *
 * A note stays where it was placed. Nothing is stored: each request works out
 * the same positions and the same texts from the message list, so a message
 * that carried a note in one request carries the identical note in every later
 * one. A note that moved with the newest tool result would change a message the
 * provider has cached, and the prompt cache would miss from that message on in
 * every turn.
 *
 * Notes are rare: the first once REMINDER_FIRST unpruned calls have piled up,
 * then one every REMINDER_STEP further calls. A prune removes the tool results
 * and their notes with them.
 *
 * Why a tool result and not a message of its own: a synthetic message would
 * break the user/assistant/toolResult alternation, which some providers reject.
 */

import type { ToolCallIndexer } from "./indexer.js";

const PRUNER_NOTE_OPEN = "<pruner-note>";
const PRUNER_NOTE_CLOSE = "</pruner-note>";

/**
 * Builds the human-readable reminder line. Wrapped in a tag-like sentinel so
 * the model can clearly distinguish it from real tool output.
 */
function buildReminderText(count: number): string {
  return `${PRUNER_NOTE_OPEN}${count} unpruned tool call result(s) currently in context. At the end of a task, call context_prune with your summary of them.${PRUNER_NOTE_CLOSE}`;
}

/** Unpruned calls before the first note, and between one note and the next. */
export const REMINDER_FIRST = 15;
export const REMINDER_STEP = 5;

function unprunedCallsOf(message: any, indexer: ToolCallIndexer): number {
  if (message?.role !== "assistant" || !Array.isArray(message.content)) return 0;
  let count = 0;
  for (const block of message.content) {
    if (block?.type !== "toolCall") continue;
    const id = block.toolCallId ?? block.id;
    if (id && !indexer.isSummarized(id) && !indexer.isKept(id)) count++;
  }
  return count;
}

/**
 * Returns the message list with a `<pruner-note>` appended to the tool results
 * that carry one, or `messages` itself when none does.
 *
 * A note goes on the last tool result of a turn's results, once the unpruned
 * calls up to there reach the next mark (REMINDER_FIRST, then REMINDER_STEP
 * after the last note). The decision for a message depends only on the
 * messages before it, so appending messages never changes an earlier one.
 * Annotated messages and their `content` arrays are clones: Pi's event payload
 * is not mutated.
 */
export function annotateWithUnprunedCount(messages: any[], indexer: ToolCallIndexer): any[] {
  let count = 0;
  let nextMark = REMINDER_FIRST;
  let out: any[] | null = null;
  for (let index = 0; index < messages.length; index++) {
    const message = messages[index];
    count += unprunedCallsOf(message, indexer);
    if (message?.role !== "toolResult" || !Array.isArray(message.content)) continue;
    if (messages[index + 1]?.role === "toolResult") continue;
    if (count < nextMark) continue;
    out ??= messages.slice();
    out[index] = { ...message, content: [...message.content, { type: "text", text: buildReminderText(count) }] };
    nextMark = count + REMINDER_STEP;
  }
  return out ?? messages;
}

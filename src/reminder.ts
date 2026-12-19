/**
 * Unpruned tool-call count reminder.
 *
 * Used only in `agentic-auto` mode. Appends a tiny `<pruner-note>` line to a
 * few user messages, telling the model how many tool-call results have not been
 * summarized yet, so it calls `context_prune` at a sensible cadence. The count
 * is checked only at turn boundaries: never mid-turn, and it never wakes the
 * agent.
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
 * Why a user message and not a message of its own: a synthetic message would
 * break the user/assistant/toolResult alternation, which some providers reject.
 * Why not a tool result: mid-turn notes interrupt work that has not yet
 * answered its question.
 */

import type { ToolCallIndexer } from "./indexer.js";

const PRUNER_NOTE_OPEN = "<pruner-note>";
const PRUNER_NOTE_CLOSE = "</pruner-note>";

/**
 * Builds the human-readable reminder line. Wrapped in a tag-like sentinel so
 * the model can clearly distinguish it from real tool output.
 */
function buildReminderText(count: number): string {
  return `${PRUNER_NOTE_OPEN}${count} unpruned tool call result(s) in context. If they answered the questions they were gathered for, call context_prune before other tool calls this turn; \`keep\` what you still need word for word.${PRUNER_NOTE_CLOSE}`;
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
 * Returns the message list with a `<pruner-note>` appended to the user messages
 * that carry one, or `messages` itself when none does.
 *
 * Notes go only on user messages: the count is checked when a turn has
 * finished, and the note is read at the start of the next turn. Nothing is
 * injected mid-turn and nothing wakes the agent. A user message carries a note
 * once the unpruned calls before it reach the next mark (REMINDER_FIRST, then
 * REMINDER_STEP after the last note). The decision for a message depends only
 * on the messages before it, so appending messages never changes an earlier
 * one. Annotated messages are clones: Pi's event payload is not mutated.
 */
export function annotateWithUnprunedCount(messages: any[], indexer: ToolCallIndexer): any[] {
  let count = 0;
  let nextMark = REMINDER_FIRST;
  let out: any[] | null = null;
  for (let index = 0; index < messages.length; index++) {
    const message = messages[index];
    count += unprunedCallsOf(message, indexer);
    if (message?.role !== "user" || count < nextMark) continue;
    const note = { type: "text", text: buildReminderText(count) };
    const content = typeof message.content === "string" ? [{ type: "text", text: message.content }, note] : [...(message.content ?? []), note];
    out ??= messages.slice();
    out[index] = { ...message, content };
    nextMark = count + REMINDER_STEP;
  }
  return out ?? messages;
}

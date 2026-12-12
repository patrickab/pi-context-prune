import type { ToolCallIndexer } from "./indexer.js";
import { CONTEXT_PRUNE_TOOL_NAME } from "./types.js";

/** What a pruned tool result says in context: its content lives in the session index. */
export const PRUNED_RESULT_TEXT = "[pruned]";

/**
 * Shrinks summarized tool calls in the `context` event message array to stubs.
 *
 * - A summarized tool call keeps its name and id, its arguments become `{}`: a Write's file content or a long
 *   command would otherwise stay in context after its result is gone.
 * - Its result keeps its place with `[pruned]` as content. Removing the result instead leaves a tool call without
 *   result, which Pi answers with a synthetic "No result provided" error in every later request.
 * - A `context_prune` call loses its `summary` argument: the summary message carries it, once.
 *
 * Messages are cloned where they change; Pi's event payload is not mutated.
 */
export function pruneMessages(messages: any[], indexer: ToolCallIndexer): any[] {
  let changed = false;
  const out = messages.map((msg) => {
    if (msg?.role === "toolResult" && indexer.isSummarized(msg.toolCallId)) {
      changed = true;
      return { ...msg, content: [{ type: "text", text: PRUNED_RESULT_TEXT }], isError: false };
    }
    if (msg?.role !== "assistant" || !Array.isArray(msg.content)) return msg;
    let blockChanged = false;
    const content = msg.content.map((block: any) => {
      if (block?.type !== "toolCall") return block;
      const summarized = indexer.isSummarized(block.id);
      const ownSummary = block.name === CONTEXT_PRUNE_TOOL_NAME && block.arguments && "summary" in block.arguments;
      if (!summarized && !ownSummary) return block;
      if (Object.keys(block.arguments ?? {}).length === 0) return block;
      blockChanged = true;
      return { ...block, arguments: {} };
    });
    if (!blockChanged) return msg;
    changed = true;
    return { ...msg, content };
  });
  return changed ? out : messages;
}

/**
 * Appends `[ref tN]` to each pending tool result, the short ref it will get when pruned, so a summary written by
 * the session model can cite its sources. A result's ref stays the same from its first request until its prune:
 * the prompt-cache prefix is not disturbed.
 */
export function annotateWithRefs(messages: any[], refs: Map<string, string>): any[] {
  if (refs.size === 0) return messages;
  let changed = false;
  const out = messages.map((msg) => {
    if (msg?.role !== "toolResult" || !Array.isArray(msg.content)) return msg;
    const ref = refs.get(msg.toolCallId);
    if (!ref) return msg;
    changed = true;
    return { ...msg, content: [...msg.content, { type: "text", text: `[ref ${ref}]` }] };
  });
  return changed ? out : messages;
}

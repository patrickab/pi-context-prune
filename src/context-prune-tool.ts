/**
 * Registers the context_prune tool: the model replaces its finished tool calls in context with a summary it writes
 * itself. `summary` is required, so the tool never falls back to the summarizer model; that one serves only the
 * automatic triggers and `/pruner now`.
 *
 * The tool is always registered (so Pi knows about it), but it is only added to the active tools list when
 * pruneOn === "agentic-auto". Activation/deactivation is handled in index.ts via ctx.setActiveTools().
 */

import { Type } from "typebox";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import type { FlushOptions } from "./types.js";
import { CONTEXT_PRUNE_TOOL_NAME } from "./types.js";

type FlushResult =
  | { ok: true; reason: "flushed" | "skipped-oversized"; batchCount: number; toolCallCount: number; rawCharCount: number; summaryCharCount: number; range?: string; keptRange?: string }
  | { ok: false; reason: string; error?: string };

const text = (value: string) => [{ type: "text" as const, text: value }];

export function registerContextPruneTool(
  pi: ExtensionAPI,
  flushFn: (ctx: ExtensionContext, options?: FlushOptions) => Promise<FlushResult>,
): void {
  pi.registerTool({
    name: CONTEXT_PRUNE_TOOL_NAME,
    label: "Prune Context",
    description:
      "Replace the finished tool calls in context with the summary you pass. " +
      "Call it once per finished unit of work: at a task boundary, or mid-task once about 10 results are pending. " +
      "List in `keep` the refs of results whose exact text the next steps still need. " +
      "Pruned originals stay retrievable with context_tree_query by their refs.",
    promptSnippet: "Replace finished tool calls in context with your own summary of them",
    promptGuidelines: [
      "Call context_prune at a task boundary with a summary that keeps only what your replies to the user do not already say.",
      "In the summary cite each fact's source by the [ref tN] its tool result ends with.",
    ],
    parameters: Type.Object({
      summary: Type.String({
        description:
          "Your summary of the pending tool calls, one line per fact under short headings. Keep exact paths, values, " +
          "commands and error text, pitfalls and their fixes, decisions with their reason and what they overturned, " +
          "options you ruled out and why (your thinking of these turns is pruned too), and " +
          "what is still open. Drop what your replies already say, each step taken, file contents on disk and irrelevant " +
          "reads. Cite refs inline, e.g. (t32).",
      }),
      keep: Type.Optional(Type.Array(Type.String(), {
        description:
          "Refs (e.g. t12) of pending results whose exact text the next steps still need. They stay raw and pending; " +
          "a later prune covers them once they no longer serve. Leave them out of the summary.",
      })),
    }),

    async execute(_toolCallId, params, signal, _onUpdate, ctx) {
      const summary = typeof params.summary === "string" ? params.summary.trim() : "";
      if (!summary) {
        return { content: text("Nothing pruned: pass your summary of the pending tool calls in `summary`."), details: { ok: false, reason: "no-summary" } };
      }
      try {
        const keep = Array.isArray(params.keep) ? params.keep.map((ref: string) => ref.trim()).filter(Boolean) : [];
        const result = await flushFn(ctx, { signal, summary, keep });
        if (!result.ok) {
          const suffix = result.error ? ` (${result.error})` : "";
          return { content: text(`Nothing pruned: ${result.reason}${suffix}.`), details: result };
        }
        return {
          content: text(`Pruned ${result.range} (${result.toolCallCount} tool calls). Your summary replaces them in context.${result.keptRange ? ` Kept raw: ${result.keptRange}.` : ""}`),
          details: result,
        };
      } catch (err: any) {
        return { content: text(`Nothing pruned: ${err.message}`), details: { ok: false, reason: "failed", error: err.message } };
      }
    },
  });
}

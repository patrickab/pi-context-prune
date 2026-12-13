import { Type } from "typebox";
import { truncateHead, DEFAULT_MAX_BYTES, DEFAULT_MAX_LINES } from "@earendil-works/pi-coding-agent";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { ToolCallIndexer } from "./indexer.js";
import { unfold } from "./folds.js";

export function registerQueryTool(pi: ExtensionAPI, indexer: ToolCallIndexer): void {
  pi.registerTool({
    name: "context_tree_query",
    label: "Query Original Tool History",
    description:
      "Retrieve what left active context: pass short refs (t12) of pruned tool calls for their full original outputs, or fold ids (f3) to unfold a folded topic one level.",
    promptSnippet: "Retrieve original pruned tool outputs by short ref",
    promptGuidelines: [
      "When you need the full output of a tool call that was summarized and pruned from context, use context_tree_query with the short refs listed in the relevant pruner-summary message.",
    ],
    parameters: Type.Object({
      toolCallIds: Type.Array(Type.String({ description: "A short ref (t12), tool call id or fold id (f3)" }), {
        description: "Refs or fold ids to look up",
      }),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, ctx) {
      const foundRecords: Record<string, any> = {};
      const blocks: string[] = [];

      for (const id of params.toolCallIds) {
        if (/^f\d+$/.test(id)) {
          blocks.push(unfold(ctx.sessionManager.getBranch(), id) ?? `## ${id}\n(no fold with this id on this branch)`);
          continue;
        }
        const record = indexer.getRecord(id);

        if (!record) {
          blocks.push(`## toolRef: ${id}\n(not found in index — may not have been summarized yet)`);
          continue;
        }

        foundRecords[id] = record;

        const status = record.isError ? "ERROR" : "OK";
        const header = [
          `## toolRef: ${id}`,
          `Tool: ${record.toolName}`,
          `Args: ${JSON.stringify(record.args, null, 2)}`,
          `Status: ${status}`,
          `Turn: ${record.turnIndex}`,
          "",
        ].join("\n");

        const t = truncateHead(record.resultText, {
          maxLines: DEFAULT_MAX_LINES,
          maxBytes: DEFAULT_MAX_BYTES,
        });

        let body = t.content;
        if (t.truncated) {
          body += `\n[Output truncated: ${t.outputLines}/${t.totalLines} lines shown]`;
        }

        blocks.push(`${header}\n${body}`);
      }

      const combined = blocks.join("\n\n---\n\n");

      return {
        content: [{ type: "text", text: combined }],
        details: { results: foundRecords },
      };
    },
  });
}

# `src`

?

## Parent

- [`.`](../module-map.md)

## Contents

| Name                                                    | Description |
| ------------------------------------------------------- | --- |
| [`batch-capture.ts`](src/batch-capture.ts.md)           | ? |
| [`commands.ts`](src/commands.ts.md)                     | ? |
| [`config.ts`](src/config.ts.md)                         | Settings schema and persistence for context-prune, built on pi-extension-settings-tui. |
| [`context-prune-tool.ts`](src/context-prune-tool.ts.md) | Registers the context_prune tool: the model replaces its finished tool calls in context with a summary it writes… |
| [`folds.ts`](src/folds.ts.md)                           | Conversation folding: the session model replaces finished topics of the conversation with summaries it writes itself,… |
| [`frontier.ts`](src/frontier.ts.md)                     | ? |
| [`indexer.ts`](src/indexer.ts.md)                       | ? |
| [`progress-text.ts`](src/progress-text.ts.md)           | ? |
| [`pruner.ts`](src/pruner.ts.md)                         | ? |
| [`query-tool.ts`](src/query-tool.ts.md)                 | ? |
| [`reminder.ts`](src/reminder.ts.md)                     | Unpruned tool-call count reminder. |
| [`stats.ts`](src/stats.ts.md)                           | ? |
| [`summarizer.ts`](src/summarizer.ts.md)                 | ? |
| [`summary-refs.ts`](src/summary-refs.ts.md)             | ? |
| [`tree-browser.ts`](src/tree-browser.ts.md)             | ? |
| [`types.ts`](src/types.ts.md)                           | Shared types for the context-prune extension. |
| [`usage-report.ts`](src/usage-report.ts.md)             | ? |

## Imported by

- [`.`](../module-map.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`AGENTIC_AUTO_SYSTEM_PROMPT`](src/types.ts.md#interface-AGENTIC_AUTO_SYSTEM_PROMPT) | constant | ×1 | ×1 | System prompt injected when agentic-auto mode is active | `src/types.ts:88-116` |
| [`CONTEXT_FOLD_TOOL_NAME`](src/folds.ts.md#interface-CONTEXT_FOLD_TOOL_NAME) | constant | ×1 | ×2 |  | `src/folds.ts:21` |
| [`CONTEXT_PRUNE_TOOL_NAME`](src/types.ts.md#interface-CONTEXT_PRUNE_TOOL_NAME) | constant | ×1 | ×4 | Name of the context_prune tool (injected only when agentic-auto mode is active) | `src/types.ts:76` |
| [`CONTEXT_TAG_TOOL_NAMES`](src/types.ts.md#interface-CONTEXT_TAG_TOOL_NAMES) | constant | ×1 | ×1 | Tool names from the pi-context extension that trigger a flush in "on-context-tag" mode. | `src/types.ts:85` |
| [`CUSTOM_TYPE_FRONTIER`](src/types.ts.md#interface-CUSTOM_TYPE_FRONTIER) | constant | ×1 | ×2 | customType for prune-frontier persistence entries (NOT in LLM context) | `src/types.ts:65` |
| [`CUSTOM_TYPE_INDEX`](src/types.ts.md#interface-CUSTOM_TYPE_INDEX) | constant | ×1 | ×1 | customType for index persistence entries (NOT in LLM context) | `src/types.ts:59` |
| [`CUSTOM_TYPE_STATS`](src/types.ts.md#interface-CUSTOM_TYPE_STATS) | constant | ×1 | ×1 | customType for stats persistence entries (NOT in LLM context) | `src/types.ts:62` |
| [`CUSTOM_TYPE_SUMMARY`](src/types.ts.md#interface-CUSTOM_TYPE_SUMMARY) | constant | ×1 | ×3 | customType for summary custom_message entries (appear in LLM context) | `src/types.ts:56` |
| [`CapturedBatch`](src/types.ts.md#interface-CapturedBatch) | interface | ×1 | ×15 | One complete batch from a single turn_end event. Represents one assistant turn that contained tool calls. | `src/types.ts:261-276` |
| [`ContextPruneConfig`](src/types.ts.md#interface-ContextPruneConfig) | interface | ×1 | ×1 | Extension config stored in ~/.pi/agent/context-prune/settings.json (and optional trusted project overrides) | `src/types.ts:185-230` |
| [`DEFAULT_CONFIG`](src/types.ts.md#interface-DEFAULT_CONFIG) | constant | ×1 | ×1 |  | `src/types.ts:232-244` |
| [`FOLD_SYSTEM_PROMPT`](src/folds.ts.md#interface-FOLD_SYSTEM_PROMPT) | constant | ×1 | ×1 |  | `src/folds.ts:368-383` |
| [`FlushOptions`](src/types.ts.md#interface-FlushOptions) | interface | ×1 | ×1 | Options accepted by `flushPending`. | `src/types.ts:374-407` |
| [`IndexEntryData`](src/types.ts.md#interface-IndexEntryData) | interface | ×1 | ×1 | Data stored via pi.appendEntry(CUSTOM_TYPE_INDEX, data). One entry per summarized batch; reconstructed into the runtime… | `src/types.ts:301-303` |
| [`PruneFrontier`](src/types.ts.md#interface-PruneFrontier) | interface | ×1 | ×2 | Snapshot of the last successfully completed prune attempt boundary. | `src/types.ts:333-352` |
| [`PruneFrontierTracker`](src/frontier.ts.md#interface-PruneFrontierTracker) | class | ×1 | ×1 | Tracks the most recent completed prune-attempt boundary. | `src/frontier.ts:12-62` |
| [`SETTINGS_PATH`](src/config.ts.md#interface-SETTINGS_PATH) | constant | ×1 | ×1 | Path to the extension's global settings file. | `src/config.ts:33` |
| [`StatsAccumulator`](src/stats.ts.md#interface-StatsAccumulator) | class | ×1 | ×1 | Accumulates cumulative token/cost stats for summarizer LLM calls. Stats are persisted to the session via… | `src/stats.ts:30-104` |
| [`ToolCallIndexer`](src/indexer.ts.md#interface-ToolCallIndexer) | class | ×1 | ×1 |  | `src/indexer.ts:10-181` |
| [`UsageSession`](src/usage-report.ts.md#interface-UsageSession) | type | ×1 | ×2 | The extension context exposes a read-only session manager type, but the runtime manager supports appendUsage. Capture… | `src/usage-report.ts:7-8` |
| [`annotateFoldNote`](src/folds.ts.md#interface-annotateFoldNote) | function | ×1 | ×1 | Asks for a fold when the context is above the threshold, on the newest user message or tool result. | `src/folds.ts:228-238` |
| [`annotateWithRefs`](src/pruner.ts.md#interface-annotateWithRefs) | function | ×1 | ×1 | Appends `[ref tN]` to each pending tool result, the short ref it will get when pruned, so a summary written by the… | `src/pruner.ts:60-75` |
| [`annotateWithUnprunedCount`](src/reminder.ts.md#interface-annotateWithUnprunedCount) | function | ×1 | ×1 | Returns the message list with a `&lt;pruner-note>` appended to the user messages that carry one, or `messages` itself when… | `src/reminder.ts:67-82` |
| [`applyFolds`](src/folds.ts.md#interface-applyFolds) | function | ×1 | ×1 | Rewrites the request: each top-level fold's turns become one user message with its text, and the fold messages… | `src/folds.ts:133-181` |
| [`captureBatch`](src/batch-capture.ts.md#interface-captureBatch) | function | ×1 | ×1 | Converts turn_end event data into a CapturedBatch. @param message      AssistantMessage (content: Array of… | `src/batch-capture.ts:8-51` |
| [`captureUnindexedBatchesFromSession`](src/batch-capture.ts.md#interface-captureUnindexedBatchesFromSession) | function | ×1 | ×1 | Scans a session branch for unsummarized tool results and groups them into CapturedBatches. Useful for capturing results… | `src/batch-capture.ts:61-139` |
| [`foldsWaiting`](src/folds.ts.md#interface-foldsWaiting) | constant | ×1 | ×1 | True when a fold was written after the latest user message, so it applies only with the next one. | `src/folds.ts:123-126` |
| [`formatSummarizerModel`](src/config.ts.md#interface-formatSummarizerModel) | function | ×1 | ×1 |  | `src/config.ts:56-59` |
| [`formatSummaryToolCallRefs`](src/summary-refs.ts.md#interface-formatSummaryToolCallRefs) | function | ×1 | ×2 |  | `src/summary-refs.ts:57-63` |
| [`groupBatchesByMode`](src/batch-capture.ts.md#interface-groupBatchesByMode) | function | ×1 | ×1 | Groups CapturedBatches according to the chosen batching mode. | `src/batch-capture.ts:187-221` |
| [`hasGlobalSettingsFile`](src/config.ts.md#interface-hasGlobalSettingsFile) | function | ×1 | ×1 | Whether the global settings file exists on disk. Its keys cannot tell: the store writes override-only diffs, so an… | `src/config.ts:39-41` |
| [`loadConfig`](src/config.ts.md#interface-loadConfig) | function | ×1 | ×1 | Reads effective config from ~/.pi/agent/context-prune/settings.json (+ trusted project overrides) or defaults on error. | `src/config.ts:324-337` |
| [`makeSummaryDetails`](src/summary-refs.ts.md#interface-makeSummaryDetails) | function | ×1 | ×1 |  | `src/summary-refs.ts:113-120` |
| [`pendingTurnsText`](src/commands.ts.md#interface-pendingTurnsText) | function | ×1 | ×3 |  | `src/commands.ts:46-48` |
| [`pruneMessages`](src/pruner.ts.md#interface-pruneMessages) | function | ×1 | ×1 | Shrinks summarized tool calls in the `context` event message array to stubs. | `src/pruner.ts:22-53` |
| [`pruneStatusText`](src/commands.ts.md#interface-pruneStatusText) | function | ×1 | ×1 |  | `src/commands.ts:50-57` |
| [`registerCommands`](src/commands.ts.md#interface-registerCommands) | function | ×1 | ×1 |  | `src/commands.ts:289-691` |
| [`registerContextPruneTool`](src/context-prune-tool.ts.md#interface-registerContextPruneTool) | function | ×1 | ×1 |  | `src/context-prune-tool.ts:21-75` |
| [`registerFoldTool`](src/folds.ts.md#interface-registerFoldTool) | function | ×1 | ×1 |  | `src/folds.ts:385-434` |
| [`registerQueryTool`](src/query-tool.ts.md#interface-registerQueryTool) | function | ×1 | ×1 |  | `src/query-tool.ts:7-72` |
| [`reportSummarizerUsage`](src/usage-report.ts.md#interface-reportSummarizerUsage) | function | ×1 | ×1 | Record one summarizer LLM call as a Pi `type: "usage"` session entry so Pi's footer, `/session`, and pi-stats (>=0.5.0,… | `src/usage-report.ts:20-39` |
| [`setPruneStatusWidget`](src/commands.ts.md#interface-setPruneStatusWidget) | function | ×1 | ×9 |  | `src/commands.ts:59-72` |
| [`stripFoldArguments`](src/folds.ts.md#interface-stripFoldArguments) | function | ×1 | ×1 | Drops the summaries from context_fold calls: the fold message carries them, once. | `src/folds.ts:210-225` |
| [`summarizeBatches`](src/summarizer.ts.md#interface-summarizeBatches) | function | ×1 | ×1 | Summarizes multiple captured batches — one LLM call per batch, executed in parallel by default or serially when… | `src/summarizer.ts:204-252` |
| [`tagTurns`](src/folds.ts.md#interface-tagTurns) | function | ×1 | ×1 | Appends `[turn qN]` to each user message of the request. | `src/folds.ts:195-207` |
| [`turnNumbers`](src/folds.ts.md#interface-turnNumbers) | function | ×1 | ×1 | Turn numbers by user-message timestamp, in branch order. | `src/folds.ts:59-65` |
| [`wrapSummaryForContext`](src/summary-refs.ts.md#interface-wrapSummaryForContext) | function | ×1 | ×3 |  | `src/summary-refs.ts:65-72` |

**`AGENTIC_AUTO_SYSTEM_PROMPT`** · `src/types.ts:88-116` · constant · ×1 files · ×1 uses

```ts
export const AGENTIC_AUTO_SYSTEM_PROMPT
```

System prompt injected when agentic-auto mode is active

**`CONTEXT_FOLD_TOOL_NAME`** · `src/folds.ts:21` · constant · ×1 files · ×2 uses

```ts
export const CONTEXT_FOLD_TOOL_NAME
```

**`CONTEXT_PRUNE_TOOL_NAME`** · `src/types.ts:76` · constant · ×1 files · ×4 uses

```ts
export const CONTEXT_PRUNE_TOOL_NAME
```

Name of the context_prune tool (injected only when agentic-auto mode is active)

**`CONTEXT_TAG_TOOL_NAMES`** · `src/types.ts:85` · constant · ×1 files · ×1 uses

```ts
export const CONTEXT_TAG_TOOL_NAMES
```

Tool names from the pi-context extension that trigger a flush in "on-context-tag" mode.

Current pi-context versions renamed `context_tag` to `context_checkpoint`
(see https://github.com/ttttmr/pi-context). The legacy name is kept for
backward compatibility with older installs of that extension.

**`CUSTOM_TYPE_FRONTIER`** · `src/types.ts:65` · constant · ×1 files · ×2 uses

```ts
export const CUSTOM_TYPE_FRONTIER
```

customType for prune-frontier persistence entries (NOT in LLM context)

**`CUSTOM_TYPE_INDEX`** · `src/types.ts:59` · constant · ×1 files · ×1 uses

```ts
export const CUSTOM_TYPE_INDEX
```

customType for index persistence entries (NOT in LLM context)

**`CUSTOM_TYPE_STATS`** · `src/types.ts:62` · constant · ×1 files · ×1 uses

```ts
export const CUSTOM_TYPE_STATS
```

customType for stats persistence entries (NOT in LLM context)

**`CUSTOM_TYPE_SUMMARY`** · `src/types.ts:56` · constant · ×1 files · ×3 uses

```ts
export const CUSTOM_TYPE_SUMMARY
```

customType for summary custom_message entries (appear in LLM context)

**`CapturedBatch`** · `src/types.ts:261-276` · interface · ×1 files · ×15 uses

```ts
export interface CapturedBatch
```

One complete batch from a single turn_end event.
Represents one assistant turn that contained tool calls.

**`ContextPruneConfig`** · `src/types.ts:185-230` · interface · ×1 files · ×1 uses

```ts
export interface ContextPruneConfig extends Record<string, unknown>
```

Extension config stored in ~/.pi/agent/context-prune/settings.json (and optional trusted project overrides)

**`DEFAULT_CONFIG`** · `src/types.ts:232-244` · constant · ×1 files · ×1 uses

```ts
export const DEFAULT_CONFIG: ContextPruneConfig
```

**`FOLD_SYSTEM_PROMPT`** · `src/folds.ts:368-383` · constant · ×1 files · ×1 uses

```ts
export const FOLD_SYSTEM_PROMPT
```

**`FlushOptions`** · `src/types.ts:374-407` · interface · ×1 files · ×1 uses

```ts
export interface FlushOptions
```

Options accepted by `flushPending`.

**`IndexEntryData`** · `src/types.ts:301-303` · interface · ×1 files · ×1 uses

```ts
export interface IndexEntryData
```

Data stored via pi.appendEntry(CUSTOM_TYPE_INDEX, data).
One entry per summarized batch; reconstructed into the runtime index on session_start.

**`PruneFrontier`** · `src/types.ts:333-352` · interface · ×1 files · ×2 uses

```ts
export interface PruneFrontier
```

Snapshot of the last successfully completed prune attempt boundary.

This advances both when pruning succeeds and when a summary is rejected for
being larger than the raw tool-result text it would replace. Operational
failures do not advance the frontier.

**`PruneFrontierTracker`** · `src/frontier.ts:12-62` · class · ×1 files · ×1 uses

```ts
export class PruneFrontierTracker
```

Tracks the most recent completed prune-attempt boundary.

The frontier advances when a prune attempt finishes, regardless of whether it
produced a persisted summary or was skipped because the summary was larger
than the raw tool outputs. It does not advance on operational failures.

**`SETTINGS_PATH`** · `src/config.ts:33` · constant · ×1 files · ×1 uses

```ts
export const SETTINGS_PATH
```

Path to the extension's global settings file.

**`StatsAccumulator`** · `src/stats.ts:30-104` · class · ×1 files · ×1 uses

```ts
export class StatsAccumulator
```

Accumulates cumulative token/cost stats for summarizer LLM calls.
Stats are persisted to the session via `pi.appendEntry(CUSTOM_TYPE_STATS, ...)`
and reconstructed on `session_start` / `session_tree`.

**`ToolCallIndexer`** · `src/indexer.ts:10-181` · class · ×1 files · ×1 uses

```ts
export class ToolCallIndexer
```

**`UsageSession`** · `src/usage-report.ts:7-8` · type · ×1 files · ×2 uses

```ts
export type UsageSession
```

The extension context exposes a read-only session manager type, but the runtime
manager supports appendUsage. Capture it before any async provider work.

**`annotateFoldNote`** · `src/folds.ts:228-238` · function · ×1 files · ×1 uses

```ts
export function annotateFoldNote(messages: any[], tokens: number | null | undefined, threshold = FOLD_THRESHOLD_TOKENS): any[]
```

Asks for a fold when the context is above the threshold, on the newest user message or tool result.

**`annotateWithRefs`** · `src/pruner.ts:60-75` · function · ×1 files · ×1 uses

```ts
export function annotateWithRefs(messages: any[], refs: Map<string, string>): any[]
```

Appends `[ref tN]` to each pending tool result, the short ref it will get when pruned, so a summary written by
the session model can cite its sources. A result's ref stays the same from its first request until its prune:
the prompt-cache prefix is not disturbed.

**`annotateWithUnprunedCount`** · `src/reminder.ts:67-82` · function · ×1 files · ×1 uses

```ts
export function annotateWithUnprunedCount(messages: any[], indexer: ToolCallIndexer): any[]
```

Returns the message list with a `<pruner-note>` appended to the user messages
that carry one, or `messages` itself when none does.

Notes go only on user messages: the count is checked when a turn has
finished, and the note is read at the start of the next turn. Nothing is
injected mid-turn and nothing wakes the agent. A user message carries a note
once the unpruned calls before it reach the next mark (REMINDER_FIRST, then
REMINDER_STEP after the last note). The decision for a message depends only
on the messages before it, so appending messages never changes an earlier
one. Annotated messages are clones: Pi's event payload is not mutated.

**`applyFolds`** · `src/folds.ts:133-181` · function · ×1 files · ×1 uses

```ts
export function applyFolds(messages: any[]): any[]
```

Rewrites the request: each top-level fold's turns become one user message with its text, and the fold messages
themselves leave their own position. Folds whose first or last user message is not in the request (an older
compaction cut it) are skipped. Returns `messages` unchanged when there is nothing to fold.

**`captureBatch`** · `src/batch-capture.ts:8-51` · function · ×1 files · ×1 uses

```ts
export function captureBatch(
  message: any,
  toolResults: any[],
  turnIndex: number,
  timestamp: number
): CapturedBatch
```

Converts turn_end event data into a CapturedBatch.
@param message      AssistantMessage (content: Array of TextContent|ThinkingContent|ToolCall)
@param toolResults  ToolResultMessage[]

**`captureUnindexedBatchesFromSession`** · `src/batch-capture.ts:61-139` · function · ×1 files · ×1 uses

```ts
export function captureUnindexedBatchesFromSession(
  branch: any[],
  indexer: { isSummarized(id: string): boolean },
  excludeToolNames: string[] = []
): CapturedBatch[]
```

Scans a session branch for unsummarized tool results and groups them into CapturedBatches.
Useful for capturing results from the current in-progress turn when a prune is triggered.

@param branch            The session message branch (from ctx.sessionManager.getBranch())
@param indexer           The pruner indexer to check for already-summarized IDs
@param excludeToolNames  Optional tool names to skip (e.g. context_prune itself)

**`foldsWaiting`** · `src/folds.ts:123-126` · constant · ×1 files · ×1 uses

```ts
export const foldsWaiting
```

True when a fold was written after the latest user message, so it applies only with the next one.

**`formatSummarizerModel`** · `src/config.ts:56-59` · function · ×1 files · ×1 uses

```ts
export function formatSummarizerModel(selection: ModelSelection | null): string
```

**`formatSummaryToolCallRefs`** · `src/summary-refs.ts:57-63` · function · ×1 files · ×2 uses

```ts
export function formatSummaryToolCallRefs(refs: SummaryToolCallRef[]): string
```

**`groupBatchesByMode`** · `src/batch-capture.ts:187-221` · function · ×1 files · ×1 uses

```ts
export function groupBatchesByMode(batches: CapturedBatch[], mode: BatchingMode): CapturedBatch[]
```

Groups CapturedBatches according to the chosen batching mode.

- "turn"          : returns the input array unchanged (one summary per assistant turn).
- "agent-message" : merges all consecutive batches that share the same `userTurnGroup`
                    into a single CapturedBatch, producing one summary per
                    user → final-agent-message span.

Batches without a `userTurnGroup` (e.g. from the live `turn_end` capture path) are
always passed through one-per-batch regardless of mode — grouping only applies to
batches captured from the session branch scan.

Merge rules:
  - `assistantText` = non-empty values joined with "\n\n"
  - `toolCalls`     = concatenation in original order
  - `turnIndex`     = last batch's turnIndex (latest turn in the group)
  - `timestamp`     = last batch's timestamp
  - `userTurnGroup` = shared group value of the merged batches

**`hasGlobalSettingsFile`** · `src/config.ts:39-41` · function · ×1 files · ×1 uses

```ts
export function hasGlobalSettingsFile(): boolean
```

Whether the global settings file exists on disk.
Its keys cannot tell: the store writes override-only diffs, so an existing file may omit `enabled`.

**`loadConfig`** · `src/config.ts:324-337` · function · ×1 files · ×1 uses

```ts
export async function loadConfig(
  options?: {
    readonly cwd?: string;
    readonly trustedProject?: boolean;
    readonly persistMigration?: boolean;
  },
): Promise<ContextPruneConfig>
```

Reads effective config from ~/.pi/agent/context-prune/settings.json (+ trusted project overrides) or defaults on error.

**`makeSummaryDetails`** · `src/summary-refs.ts:113-120` · function · ×1 files · ×1 uses

```ts
export function makeSummaryDetails(batch: CapturedBatch, refs: SummaryToolCallRef[])
```

**`pendingTurnsText`** · `src/commands.ts:46-48` · function · ×1 files · ×3 uses

```ts
export function pendingTurnsText(config: ContextPruneConfig, count: number): string
```

**`pruneMessages`** · `src/pruner.ts:22-53` · function · ×1 files · ×1 uses

```ts
export function pruneMessages(messages: any[], indexer: ToolCallIndexer): any[]
```

Shrinks summarized tool calls in the `context` event message array to stubs.

- A summarized tool call keeps its name and id, its arguments become `{}`: a Write's file content or a long
  command would otherwise stay in context after its result is gone.
- Its result keeps its place with `[pruned]` as content. Removing the result instead leaves a tool call without
  result, which Pi answers with a synthetic "No result provided" error in every later request.
- A `context_prune` call loses its `summary` argument: the summary message carries it, once.
- An assistant message with a summarized tool call loses its thinking: the summary keeps the conclusions, and
  stale reasoning would otherwise outlive the facts it was based on. The last assistant message keeps its
  thinking: Anthropic requires it there while a tool loop runs, and Pi drops earlier thinking itself on model
  switches, so providers accept the omission.

Messages are cloned where they change; Pi's event payload is not mutated.

**`pruneStatusText`** · `src/commands.ts:50-57` · function · ×1 files · ×1 uses

```ts
export function pruneStatusText(config: ContextPruneConfig, stats?: SummarizerStats, status?: string): string
```

**`registerCommands`** · `src/commands.ts:289-691` · function · ×1 files · ×1 uses

```ts
export function registerCommands(
  pi: ExtensionAPI,
  currentConfig: { value: ContextPruneConfig },
  flushPending: (ctx: ExtensionCommandContext, options?: FlushOptions) => Promise<
    | { ok: true; reason: "flushed" | "skipped-oversized"; batchCount: number; toolCallCount: number; rawCharCount: number; summaryCharCount: number }
    | { ok: false; reason: string; error?: string }
  >,
  capturePendingBatches: (ctx: ExtensionCommandContext) => CapturedBatch[],
  syncToolActivation: () => void,
  getStats: () => SummarizerStats,
  indexer: ToolCallIndexer,
): void
```

**`registerContextPruneTool`** · `src/context-prune-tool.ts:21-75` · function · ×1 files · ×1 uses

```ts
export function registerContextPruneTool(
  pi: ExtensionAPI,
  flushFn: (ctx: ExtensionContext, options?: FlushOptions) => Promise<FlushResult>,
): void
```

**`registerFoldTool`** · `src/folds.ts:385-434` · function · ×1 files · ×1 uses

```ts
export function registerFoldTool(pi: ExtensionAPI): void
```

**`registerQueryTool`** · `src/query-tool.ts:7-72` · function · ×1 files · ×1 uses

```ts
export function registerQueryTool(pi: ExtensionAPI, indexer: ToolCallIndexer): void
```

**`reportSummarizerUsage`** · `src/usage-report.ts:20-39` · function · ×1 files · ×1 uses

```ts
export function reportSummarizerUsage(
  session: UsageSession,
  response: AssistantMessage,
  batch: CapturedBatch,
  notifyError: (error: unknown) => void,
): void
```

Record one summarizer LLM call as a Pi `type: "usage"` session entry so Pi's
footer, `/session`, and pi-stats (>=0.5.0, which reads Pi usage entries directly)
all see the spend exactly once.

Called from the `onUsage` hook in summarizer.ts, which fires as soon as the
provider returns a final AssistantMessage — before any stopReason check, text
extraction, or throw/null return — so failed, oversized, and aborted-with-usage
calls are all billed. Errors are reported via notifyError and never fail a prune.

**`setPruneStatusWidget`** · `src/commands.ts:59-72` · function · ×1 files · ×9 uses

```ts
export function setPruneStatusWidget(
  ctx: { ui: { setStatus: (id: string, text?: string) => void } },
  config: ContextPruneConfig,
  value?: SummarizerStats | string,
  stats?: SummarizerStats,
): void
```

**`stripFoldArguments`** · `src/folds.ts:210-225` · function · ×1 files · ×1 uses

```ts
export function stripFoldArguments(messages: any[]): any[]
```

Drops the summaries from context_fold calls: the fold message carries them, once.

**`summarizeBatches`** · `src/summarizer.ts:204-252` · function · ×1 files · ×1 uses

```ts
export async function summarizeBatches(
  batches: CapturedBatch[],
  config: ContextPruneConfig,
  ctx: ExtensionContext,
  options: SummarizeBatchesOptions = {}
): Promise<Array<SummarizeResult | null>>
```

Summarizes multiple captured batches — one LLM call per batch, executed
in parallel by default or serially when `config.batchExecution === "serial"`.

Returns an array of per-batch results. Each element is either a SummarizeResult
(success) or null (that specific batch's call failed). The array length always
equals batches.length so callers can zip by index.

Rationale for separate per-batch calls instead of a single merged call:
  • Each batch becomes its own summary message, so they can be rendered,
    browsed, and recovered independently via context_tree_query.
  • Parallel execution (default) keeps end-to-end latency low; serial
    execution can be opted into via settings to avoid overwhelming local
    or single-slot inference servers with concurrent requests.

**`tagTurns`** · `src/folds.ts:195-207` · function · ×1 files · ×1 uses

```ts
export function tagTurns(messages: any[], numbers: Map<number, number>): any[]
```

Appends `[turn qN]` to each user message of the request.

**`turnNumbers`** · `src/folds.ts:59-65` · function · ×1 files · ×1 uses

```ts
export function turnNumbers(branch: any[]): Map<number, number>
```

Turn numbers by user-message timestamp, in branch order.

**`wrapSummaryForContext`** · `src/summary-refs.ts:65-72` · function · ×1 files · ×3 uses

```ts
export function wrapSummaryForContext(summaryText: string): string
```

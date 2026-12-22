# `src/types.ts`

Shared types for the context-prune extension.

## Directory

- [`src/`](../src.md)

## Imported by

- [`index.ts`](../index.ts.md)
- [`src/batch-capture.ts`](batch-capture.ts.md)
- [`src/commands.ts`](commands.ts.md)
- [`src/config.ts`](config.ts.md)
- [`src/context-prune-tool.ts`](context-prune-tool.ts.md)
- [`src/frontier.ts`](frontier.ts.md)
- [`src/indexer.ts`](indexer.ts.md)
- [`src/progress-text.ts`](progress-text.ts.md)
- [`src/pruner.ts`](pruner.ts.md)
- [`src/stats.ts`](stats.ts.md)
- [`src/summarizer.ts`](summarizer.ts.md)
- [`src/summary-refs.ts`](summary-refs.ts.md)
- [`src/tree-browser.ts`](tree-browser.ts.md)
- [`src/usage-report.ts`](usage-report.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`CapturedBatch`](#interface-CapturedBatch) | interface | ×8 | ×33 | One complete batch from a single turn_end event. Represents one assistant turn that contained tool calls. | `src/types.ts:261-276` |
| [`ContextPruneConfig`](#interface-ContextPruneConfig) | interface | ×4 | ×35 | Extension config stored in ~/.pi/agent/context-prune/settings.json (and optional trusted project overrides) | `src/types.ts:185-230` |
| [`CONTEXT_PRUNE_TOOL_NAME`](#interface-CONTEXT_PRUNE_TOOL_NAME) | constant | ×3 | ×6 | Name of the context_prune tool (injected only when agentic-auto mode is active) | `src/types.ts:76` |
| [`CUSTOM_TYPE_SUMMARY`](#interface-CUSTOM_TYPE_SUMMARY) | constant | ×3 | ×5 | customType for summary custom_message entries (appear in LLM context) | `src/types.ts:56` |
| [`FlushOptions`](#interface-FlushOptions) | interface | ×3 | ×3 | Options accepted by `flushPending`. | `src/types.ts:374-407` |
| [`CUSTOM_TYPE_FRONTIER`](#interface-CUSTOM_TYPE_FRONTIER) | constant | ×2 | ×4 | customType for prune-frontier persistence entries (NOT in LLM context) | `src/types.ts:65` |
| [`CUSTOM_TYPE_INDEX`](#interface-CUSTOM_TYPE_INDEX) | constant | ×2 | ×3 | customType for index persistence entries (NOT in LLM context) | `src/types.ts:59` |
| [`CUSTOM_TYPE_STATS`](#interface-CUSTOM_TYPE_STATS) | constant | ×2 | ×3 | customType for stats persistence entries (NOT in LLM context) | `src/types.ts:62` |
| [`DEFAULT_CONFIG`](#interface-DEFAULT_CONFIG) | constant | ×2 | ×13 |  | `src/types.ts:232-244` |
| [`IndexEntryData`](#interface-IndexEntryData) | interface | ×2 | ×3 | Data stored via pi.appendEntry(CUSTOM_TYPE_INDEX, data). One entry per summarized batch; reconstructed into the runtime… | `src/types.ts:301-303` |
| [`PRUNE_ON_MODES`](#interface-PRUNE_ON_MODES) | constant | ×2 | ×6 | Choices for the prune-on setting (used by commands and settings overlay) | `src/types.ts:176-182` |
| [`PruneFrontier`](#interface-PruneFrontier) | interface | ×2 | ×7 | Snapshot of the last successfully completed prune attempt boundary. | `src/types.ts:333-352` |
| [`SummarizerStats`](#interface-SummarizerStats) | interface | ×2 | ×9 | Cumulative token/cost stats for summarizer LLM calls. Persisted via pi.appendEntry(CUSTOM_TYPE_STATS, ...) so stats… | `src/types.ts:312-321` |
| [`ToolCallRecord`](#interface-ToolCallRecord) | interface | ×2 | ×8 | A single tool call record stored in the runtime index. Contains the full original tool output for context_tree_query… | `src/types.ts:284-293` |
| [`AGENTIC_AUTO_SYSTEM_PROMPT`](#interface-AGENTIC_AUTO_SYSTEM_PROMPT) | constant | ×1 | ×1 | System prompt injected when agentic-auto mode is active | `src/types.ts:88-116` |
| [`BATCHING_MODES`](#interface-BATCHING_MODES) | constant | ×1 | ×4 | Choices for the batching-mode setting (used by commands and settings overlay) | `src/types.ts:164-167` |
| [`BATCH_EXECUTION_MODES`](#interface-BATCH_EXECUTION_MODES) | constant | ×1 | ×1 | Choices for the batch-execution setting (used by commands and settings overlay) | `src/types.ts:170-173` |
| [`BatchingMode`](#interface-BatchingMode) | type | ×1 | ×1 | Granularity of pruning batches. | `src/types.ts:140` |
| [`CONTEXT_TAG_TOOL_NAMES`](#interface-CONTEXT_TAG_TOOL_NAMES) | constant | ×1 | ×1 | Tool names from the pi-context extension that trigger a flush in "on-context-tag" mode. | `src/types.ts:85` |
| [`CapturedToolCall`](#interface-CapturedToolCall) | interface | ×1 | ×2 | A single tool call + its result as captured from turn_end | `src/types.ts:249-255` |
| [`ModelThinkingLevel`](#interface-ModelThinkingLevel) | unknown | ×1 | ×1 |  | `src/types.ts:51` |
| [`PROGRESS_WIDGET_ID`](#interface-PROGRESS_WIDGET_ID) | constant | ×1 | ×2 | Widget ID for the live /pruner now progress panel shown above the editor. | `src/types.ts:73` |
| [`PruneOn`](#interface-PruneOn) | type | ×1 | ×2 | When summarization (and context pruning) is triggered. | `src/types.ts:132` |
| [`STATUS_WIDGET_ID`](#interface-STATUS_WIDGET_ID) | constant | ×1 | ×2 | Footer status widget ID | `src/types.ts:68` |
| [`SUMMARIZER_THINKING_LEVELS`](#interface-SUMMARIZER_THINKING_LEVELS) | constant | ×1 | ×3 | Choices for the summarizer thinking setting (used by CLI commands and help) | `src/types.ts:153-161` |
| [`SummarizeBatchOptions`](#interface-SummarizeBatchOptions) | interface | ×1 | ×1 | Options for a single summarizeBatch() call. | `src/types.ts:410-425` |
| [`SummarizeBatchesOptions`](#interface-SummarizeBatchesOptions) | interface | ×1 | ×1 | Options for summarizeBatches() when callers want live per-batch progress or usage hooks. | `src/types.ts:428-442` |
| [`SummarizeResult`](#interface-SummarizeResult) | interface | ×1 | ×4 | Result of a summarization call — the summary text plus LLM usage data. | `src/types.ts:447-464` |
| [`SummarizerThinking`](#interface-SummarizerThinking) | type | ×1 | ×1 | Thinking/reasoning level requested for explicit summarizer LLM calls. | `src/types.ts:150` |
| [`ModelSelection`](#interface-ModelSelection) | unknown | ×0 | ×0 |  | `src/types.ts:51` |

<a id="interface-CapturedBatch"></a>

**`CapturedBatch`** · `src/types.ts:261-276` · interface · ×8 files · ×33 uses

```ts
export interface CapturedBatch
```

One complete batch from a single turn_end event.
Represents one assistant turn that contained tool calls.

<a id="interface-ContextPruneConfig"></a>

**`ContextPruneConfig`** · `src/types.ts:185-230` · interface · ×4 files · ×35 uses

```ts
export interface ContextPruneConfig extends Record<string, unknown>
```

Extension config stored in ~/.pi/agent/context-prune/settings.json (and optional trusted project overrides)

<a id="interface-CONTEXT_PRUNE_TOOL_NAME"></a>

**`CONTEXT_PRUNE_TOOL_NAME`** · `src/types.ts:76` · constant · ×3 files · ×6 uses

```ts
export const CONTEXT_PRUNE_TOOL_NAME
```

Name of the context_prune tool (injected only when agentic-auto mode is active)

<a id="interface-CUSTOM_TYPE_SUMMARY"></a>

**`CUSTOM_TYPE_SUMMARY`** · `src/types.ts:56` · constant · ×3 files · ×5 uses

```ts
export const CUSTOM_TYPE_SUMMARY
```

customType for summary custom_message entries (appear in LLM context)

<a id="interface-FlushOptions"></a>

**`FlushOptions`** · `src/types.ts:374-407` · interface · ×3 files · ×3 uses

```ts
export interface FlushOptions
```

Options accepted by `flushPending`.

<a id="interface-CUSTOM_TYPE_FRONTIER"></a>

**`CUSTOM_TYPE_FRONTIER`** · `src/types.ts:65` · constant · ×2 files · ×4 uses

```ts
export const CUSTOM_TYPE_FRONTIER
```

customType for prune-frontier persistence entries (NOT in LLM context)

<a id="interface-CUSTOM_TYPE_INDEX"></a>

**`CUSTOM_TYPE_INDEX`** · `src/types.ts:59` · constant · ×2 files · ×3 uses

```ts
export const CUSTOM_TYPE_INDEX
```

customType for index persistence entries (NOT in LLM context)

<a id="interface-CUSTOM_TYPE_STATS"></a>

**`CUSTOM_TYPE_STATS`** · `src/types.ts:62` · constant · ×2 files · ×3 uses

```ts
export const CUSTOM_TYPE_STATS
```

customType for stats persistence entries (NOT in LLM context)

<a id="interface-DEFAULT_CONFIG"></a>

**`DEFAULT_CONFIG`** · `src/types.ts:232-244` · constant · ×2 files · ×13 uses

```ts
export const DEFAULT_CONFIG: ContextPruneConfig
```

<a id="interface-IndexEntryData"></a>

**`IndexEntryData`** · `src/types.ts:301-303` · interface · ×2 files · ×3 uses

```ts
export interface IndexEntryData
```

Data stored via pi.appendEntry(CUSTOM_TYPE_INDEX, data).
One entry per summarized batch; reconstructed into the runtime index on session_start.

<a id="interface-PRUNE_ON_MODES"></a>

**`PRUNE_ON_MODES`** · `src/types.ts:176-182` · constant · ×2 files · ×6 uses

```ts
export const PRUNE_ON_MODES: { value: PruneOn; label: string }[]
```

Choices for the prune-on setting (used by commands and settings overlay)

<a id="interface-PruneFrontier"></a>

**`PruneFrontier`** · `src/types.ts:333-352` · interface · ×2 files · ×7 uses

```ts
export interface PruneFrontier
```

Snapshot of the last successfully completed prune attempt boundary.

This advances both when pruning succeeds and when a summary is rejected for
being larger than the raw tool-result text it would replace. Operational
failures do not advance the frontier.

<a id="interface-SummarizerStats"></a>

**`SummarizerStats`** · `src/types.ts:312-321` · interface · ×2 files · ×9 uses

```ts
export interface SummarizerStats
```

Cumulative token/cost stats for summarizer LLM calls.
Persisted via pi.appendEntry(CUSTOM_TYPE_STATS, ...) so stats survive
restarts and branch navigation.

<a id="interface-ToolCallRecord"></a>

**`ToolCallRecord`** · `src/types.ts:284-293` · interface · ×2 files · ×8 uses

```ts
export interface ToolCallRecord
```

A single tool call record stored in the runtime index.
Contains the full original tool output for context_tree_query recovery.

<a id="interface-AGENTIC_AUTO_SYSTEM_PROMPT"></a>

**`AGENTIC_AUTO_SYSTEM_PROMPT`** · `src/types.ts:88-116` · constant · ×1 files · ×1 uses

```ts
export const AGENTIC_AUTO_SYSTEM_PROMPT
```

System prompt injected when agentic-auto mode is active

<a id="interface-BATCHING_MODES"></a>

**`BATCHING_MODES`** · `src/types.ts:164-167` · constant · ×1 files · ×4 uses

```ts
export const BATCHING_MODES: { value: BatchingMode; label: string }[]
```

Choices for the batching-mode setting (used by commands and settings overlay)

<a id="interface-BATCH_EXECUTION_MODES"></a>

**`BATCH_EXECUTION_MODES`** · `src/types.ts:170-173` · constant · ×1 files · ×1 uses

```ts
export const BATCH_EXECUTION_MODES: { value: BatchExecutionMode; label: string }[]
```

Choices for the batch-execution setting (used by commands and settings overlay)

<a id="interface-BatchingMode"></a>

**`BatchingMode`** · `src/types.ts:140` · type · ×1 files · ×1 uses

```ts
export type BatchingMode
```

Granularity of pruning batches.
- "turn"          : one summary per assistant turn
- "agent-message" : one summary per full user → final-agent-message span
                    (merges all turns between two consecutive user messages; default)

<a id="interface-CONTEXT_TAG_TOOL_NAMES"></a>

**`CONTEXT_TAG_TOOL_NAMES`** · `src/types.ts:85` · constant · ×1 files · ×1 uses

```ts
export const CONTEXT_TAG_TOOL_NAMES
```

Tool names from the pi-context extension that trigger a flush in "on-context-tag" mode.

Current pi-context versions renamed `context_tag` to `context_checkpoint`
(see https://github.com/ttttmr/pi-context). The legacy name is kept for
backward compatibility with older installs of that extension.

<a id="interface-CapturedToolCall"></a>

**`CapturedToolCall`** · `src/types.ts:249-255` · interface · ×1 files · ×2 uses

```ts
export interface CapturedToolCall
```

A single tool call + its result as captured from turn_end

<a id="interface-ModelThinkingLevel"></a>

**`ModelThinkingLevel`** · `src/types.ts:51` · unknown · ×1 files · ×1 uses

<a id="interface-PROGRESS_WIDGET_ID"></a>

**`PROGRESS_WIDGET_ID`** · `src/types.ts:73` · constant · ×1 files · ×2 uses

```ts
export const PROGRESS_WIDGET_ID
```

Widget ID for the live /pruner now progress panel shown above the editor.

<a id="interface-PruneOn"></a>

**`PruneOn`** · `src/types.ts:132` · type · ×1 files · ×2 uses

```ts
export type PruneOn
```

When summarization (and context pruning) is triggered.
- "every-turn"     : after every assistant turn that calls tools
- "on-context-tag" : batches up turns and flushes when the model calls context_checkpoint
                      (legacy pi-context name: context_tag)
- "on-demand"      : only when the user runs /pruner now
- "agent-message"  : batches up turns and flushes when the agent sends a final text response
                      (a turn with no tool calls), or when the agent loop ends
- "agentic-auto"   : the LLM agent decides when to prune by calling the context_prune tool;
                      the tool is only active in this mode and guided by prompt instructions
                      (default)

<a id="interface-STATUS_WIDGET_ID"></a>

**`STATUS_WIDGET_ID`** · `src/types.ts:68` · constant · ×1 files · ×2 uses

```ts
export const STATUS_WIDGET_ID
```

Footer status widget ID

<a id="interface-SUMMARIZER_THINKING_LEVELS"></a>

**`SUMMARIZER_THINKING_LEVELS`** · `src/types.ts:153-161` · constant · ×1 files · ×3 uses

```ts
export const SUMMARIZER_THINKING_LEVELS: { value: SummarizerThinking; label: string }[]
```

Choices for the summarizer thinking setting (used by CLI commands and help)

<a id="interface-SummarizeBatchOptions"></a>

**`SummarizeBatchOptions`** · `src/types.ts:410-425` · interface · ×1 files · ×1 uses

```ts
export interface SummarizeBatchOptions
```

Options for a single summarizeBatch() call.

<a id="interface-SummarizeBatchesOptions"></a>

**`SummarizeBatchesOptions`** · `src/types.ts:428-442` · interface · ×1 files · ×1 uses

```ts
export interface SummarizeBatchesOptions
```

Options for summarizeBatches() when callers want live per-batch progress or usage hooks.

<a id="interface-SummarizeResult"></a>

**`SummarizeResult`** · `src/types.ts:447-464` · interface · ×1 files · ×4 uses

```ts
export interface SummarizeResult
```

Result of a summarization call — the summary text plus LLM usage data.

<a id="interface-SummarizerThinking"></a>

**`SummarizerThinking`** · `src/types.ts:150` · type · ×1 files · ×1 uses

```ts
export type SummarizerThinking
```

Thinking/reasoning level requested for explicit summarizer LLM calls.

<a id="interface-ModelSelection"></a>

**`ModelSelection`** · `src/types.ts:51` · unknown · ×0 files · ×0 uses

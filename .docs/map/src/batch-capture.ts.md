# `src/batch-capture.ts`

?

## Directory

- [`src/`](../src.md)

## Imports

- [`src/types.ts`](types.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)
- [`src/summarizer.ts`](summarizer.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`captureBatch`](#interface-captureBatch) | function | ×1 | ×1 | Converts turn_end event data into a CapturedBatch. @param message      AssistantMessage (content: Array of… | `src/batch-capture.ts:8-51` |
| [`captureUnindexedBatchesFromSession`](#interface-captureUnindexedBatchesFromSession) | function | ×1 | ×1 | Scans a session branch for unsummarized tool results and groups them into CapturedBatches. Useful for capturing results… | `src/batch-capture.ts:61-139` |
| [`groupBatchesByMode`](#interface-groupBatchesByMode) | function | ×1 | ×1 | Groups CapturedBatches according to the chosen batching mode. | `src/batch-capture.ts:187-221` |
| [`serializeBatchForSummarizer`](#interface-serializeBatchForSummarizer) | function | ×1 | ×1 | Serializes a single CapturedBatch into readable text for the summarizer LLM. | `src/batch-capture.ts:142-166` |

<a id="interface-captureBatch"></a>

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

<a id="interface-captureUnindexedBatchesFromSession"></a>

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

<a id="interface-groupBatchesByMode"></a>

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

<a id="interface-serializeBatchForSummarizer"></a>

**`serializeBatchForSummarizer`** · `src/batch-capture.ts:142-166` · function · ×1 files · ×1 uses

```ts
export function serializeBatchForSummarizer(batch: CapturedBatch): string
```

Serializes a single CapturedBatch into readable text for the summarizer LLM.

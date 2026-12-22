# `src/summarizer.ts`

?

## Directory

- [`src/`](../src.md)

## Imports

- [`src/batch-capture.ts`](batch-capture.ts.md)
- [`src/types.ts`](types.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`summarizeBatches`](#interface-summarizeBatches) | function | ×1 | ×1 | Summarizes multiple captured batches — one LLM call per batch, executed in parallel by default or serially when… | `src/summarizer.ts:204-252` |
| [`resolveModel`](#interface-resolveModel) | function | ×0 | ×0 | Returns the model to use for summarization. config.summarizerModel === null => ctx.model { model: "provider/model-id",… | `src/summarizer.ts:39-63` |
| [`summarizeBatch`](#interface-summarizeBatch) | function | ×0 | ×0 | Summarizes a captured batch. Returns formatted markdown string, or null on failure. Shows user-visible errors via… | `src/summarizer.ts:75-187` |
| [`summarizerThinkingOptions`](#interface-summarizerThinkingOptions) | function | ×0 | ×0 |  | `src/summarizer.ts:21-32` |

<a id="interface-summarizeBatches"></a>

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

<a id="interface-resolveModel"></a>

**`resolveModel`** · `src/summarizer.ts:39-63` · function · ×0 files · ×0 uses

```ts
export function resolveModel(config: ContextPruneConfig, ctx: ExtensionContext): any
```

Returns the model to use for summarization.
config.summarizerModel === null => ctx.model
{ model: "provider/model-id", thinkingLevel } => ctx.modelRegistry.find(provider, modelId), fallback to ctx.model with warning

<a id="interface-summarizeBatch"></a>

**`summarizeBatch`** · `src/summarizer.ts:75-187` · function · ×0 files · ×0 uses

```ts
export async function summarizeBatch(
  batch: CapturedBatch,
  config: ContextPruneConfig,
  ctx: ExtensionContext,
  options: SummarizeBatchOptions = {}
): Promise<SummarizeResult | null>
```

Summarizes a captured batch. Returns formatted markdown string, or null on failure.
Shows user-visible errors via ctx.ui.notify.

<a id="interface-summarizerThinkingOptions"></a>

**`summarizerThinkingOptions`** · `src/summarizer.ts:21-32` · function · ×0 files · ×0 uses

```ts
export function summarizerThinkingOptions(config: ContextPruneConfig): Record<string, unknown>
```

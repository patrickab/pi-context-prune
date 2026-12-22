# `src/commands.ts`

?

## Directory

- [`src/`](../src.md)

## Imports

- [`src/config.ts`](config.ts.md)
- [`src/indexer.ts`](indexer.ts.md)
- [`src/stats.ts`](stats.ts.md)
- [`src/summary-refs.ts`](summary-refs.ts.md)
- [`src/tree-browser.ts`](tree-browser.ts.md)
- [`src/types.ts`](types.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`pendingTurnsText`](#interface-pendingTurnsText) | function | ×1 | ×3 |  | `src/commands.ts:46-48` |
| [`pruneStatusText`](#interface-pruneStatusText) | function | ×1 | ×1 |  | `src/commands.ts:50-57` |
| [`registerCommands`](#interface-registerCommands) | function | ×1 | ×1 |  | `src/commands.ts:289-691` |
| [`setPruneStatusWidget`](#interface-setPruneStatusWidget) | function | ×1 | ×9 |  | `src/commands.ts:59-72` |

<a id="interface-pendingTurnsText"></a>

**`pendingTurnsText`** · `src/commands.ts:46-48` · function · ×1 files · ×3 uses

```ts
export function pendingTurnsText(config: ContextPruneConfig, count: number): string
```

<a id="interface-pruneStatusText"></a>

**`pruneStatusText`** · `src/commands.ts:50-57` · function · ×1 files · ×1 uses

```ts
export function pruneStatusText(config: ContextPruneConfig, stats?: SummarizerStats, status?: string): string
```

<a id="interface-registerCommands"></a>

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

<a id="interface-setPruneStatusWidget"></a>

**`setPruneStatusWidget`** · `src/commands.ts:59-72` · function · ×1 files · ×9 uses

```ts
export function setPruneStatusWidget(
  ctx: { ui: { setStatus: (id: string, text?: string) => void } },
  config: ContextPruneConfig,
  value?: SummarizerStats | string,
  stats?: SummarizerStats,
): void
```

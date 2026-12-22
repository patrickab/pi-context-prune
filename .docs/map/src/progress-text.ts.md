# `src/progress-text.ts`

?

## Directory

- [`src/`](../src.md)

## Imports

- [`src/stats.ts`](stats.ts.md)
- [`src/types.ts`](types.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`pruneProgressText`](#interface-pruneProgressText) | function | ×0 | ×0 | Shared formatter for live prune progress, used by /pruner now and the context_prune tool so both paths show the exact… | `src/progress-text.ts:8-26` |

<a id="interface-pruneProgressText"></a>

**`pruneProgressText`** · `src/progress-text.ts:8-26` · function · ×0 files · ×0 uses

```ts
export function pruneProgressText(
  batch: CapturedBatch,
  index: number,
  total: number,
  receivedChars: number,
  phase: "running" | "done" | "skipped" = "running",
): string
```

Shared formatter for live prune progress, used by /pruner now and the
context_prune tool so both paths show the exact same text.

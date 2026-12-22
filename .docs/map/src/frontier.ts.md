# `src/frontier.ts`

?

## Directory

- [`src/`](../src.md)

## Imports

- [`src/types.ts`](types.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`PruneFrontierTracker`](#interface-PruneFrontierTracker) | class | ×1 | ×1 | Tracks the most recent completed prune-attempt boundary. | `src/frontier.ts:12-62` |

<a id="interface-PruneFrontierTracker"></a>

**`PruneFrontierTracker`** · `src/frontier.ts:12-62` · class · ×1 files · ×1 uses

```ts
export class PruneFrontierTracker
```

Tracks the most recent completed prune-attempt boundary.

The frontier advances when a prune attempt finishes, regardless of whether it
produced a persisted summary or was skipped because the summary was larger
than the raw tool outputs. It does not advance on operational failures.

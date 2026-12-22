# `src/summary-refs.ts`

?

## Directory

- [`src/`](../src.md)

## Imports

- [`src/types.ts`](types.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)
- [`src/commands.ts`](commands.ts.md)
- [`src/indexer.ts`](indexer.ts.md)
- [`src/tree-browser.ts`](tree-browser.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`normalizeSummaryToolCallRefs`](#interface-normalizeSummaryToolCallRefs) | function | ×3 | ×3 |  | `src/summary-refs.ts:37-55` |
| [`unwrapSummaryForDisplay`](#interface-unwrapSummaryForDisplay) | function | ×2 | ×2 |  | `src/summary-refs.ts:74-111` |
| [`SummaryToolCallRef`](#interface-SummaryToolCallRef) | interface | ×1 | ×4 |  | `src/summary-refs.ts:3-6` |
| [`buildShortToolCallRefs`](#interface-buildShortToolCallRefs) | function | ×1 | ×1 |  | `src/summary-refs.ts:26-35` |
| [`formatSummaryToolCallRefs`](#interface-formatSummaryToolCallRefs) | function | ×1 | ×2 |  | `src/summary-refs.ts:57-63` |
| [`makeSummaryDetails`](#interface-makeSummaryDetails) | function | ×1 | ×1 |  | `src/summary-refs.ts:113-120` |
| [`wrapSummaryForContext`](#interface-wrapSummaryForContext) | function | ×1 | ×3 |  | `src/summary-refs.ts:65-72` |

<a id="interface-normalizeSummaryToolCallRefs"></a>

**`normalizeSummaryToolCallRefs`** · `src/summary-refs.ts:37-55` · function · ×3 files · ×3 uses

```ts
export function normalizeSummaryToolCallRefs(details: unknown): SummaryToolCallRef[]
```

<a id="interface-unwrapSummaryForDisplay"></a>

**`unwrapSummaryForDisplay`** · `src/summary-refs.ts:74-111` · function · ×2 files · ×2 uses

```ts
export function unwrapSummaryForDisplay(content: string | unknown): string
```

<a id="interface-SummaryToolCallRef"></a>

**`SummaryToolCallRef`** · `src/summary-refs.ts:3-6` · interface · ×1 files · ×4 uses

```ts
export interface SummaryToolCallRef
```

<a id="interface-buildShortToolCallRefs"></a>

**`buildShortToolCallRefs`** · `src/summary-refs.ts:26-35` · function · ×1 files · ×1 uses

```ts
export function buildShortToolCallRefs(
  toolCallIds: string[],
  startIndex: number,
): { refs: SummaryToolCallRef[]; nextIndex: number }
```

<a id="interface-formatSummaryToolCallRefs"></a>

**`formatSummaryToolCallRefs`** · `src/summary-refs.ts:57-63` · function · ×1 files · ×2 uses

```ts
export function formatSummaryToolCallRefs(refs: SummaryToolCallRef[]): string
```

<a id="interface-makeSummaryDetails"></a>

**`makeSummaryDetails`** · `src/summary-refs.ts:113-120` · function · ×1 files · ×1 uses

```ts
export function makeSummaryDetails(batch: CapturedBatch, refs: SummaryToolCallRef[])
```

<a id="interface-wrapSummaryForContext"></a>

**`wrapSummaryForContext`** · `src/summary-refs.ts:65-72` · function · ×1 files · ×3 uses

```ts
export function wrapSummaryForContext(summaryText: string): string
```

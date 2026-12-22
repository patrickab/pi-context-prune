# `src/stats.ts`

?

## Directory

- [`src/`](../src.md)

## Imports

- [`src/types.ts`](types.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)
- [`src/commands.ts`](commands.ts.md)
- [`src/progress-text.ts`](progress-text.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`formatCharProgress`](#interface-formatCharProgress) | function | ×2 | ×3 | Format live char progress like "1.2k summary chars / 8.4k raw chars". | `src/stats.ts:121-125` |
| [`StatsAccumulator`](#interface-StatsAccumulator) | class | ×1 | ×1 | Accumulates cumulative token/cost stats for summarizer LLM calls. Stats are persisted to the session via… | `src/stats.ts:30-104` |
| [`formatCost`](#interface-formatCost) | function | ×1 | ×3 | Format cost like "$0.003" | `src/stats.ts:128-131` |
| [`formatTokens`](#interface-formatTokens) | function | ×1 | ×6 | Format token counts like Pi's status line (e.g. "1.2k", "340") | `src/stats.ts:116-118` |

<a id="interface-formatCharProgress"></a>

**`formatCharProgress`** · `src/stats.ts:121-125` · function · ×2 files · ×3 uses

```ts
export function formatCharProgress(receivedChars: number, rawChars?: number): string
```

Format live char progress like "1.2k summary chars / 8.4k raw chars".

<a id="interface-StatsAccumulator"></a>

**`StatsAccumulator`** · `src/stats.ts:30-104` · class · ×1 files · ×1 uses

```ts
export class StatsAccumulator
```

Accumulates cumulative token/cost stats for summarizer LLM calls.
Stats are persisted to the session via `pi.appendEntry(CUSTOM_TYPE_STATS, ...)`
and reconstructed on `session_start` / `session_tree`.

<a id="interface-formatCost"></a>

**`formatCost`** · `src/stats.ts:128-131` · function · ×1 files · ×3 uses

```ts
export function formatCost(n: number): string
```

Format cost like "$0.003"

<a id="interface-formatTokens"></a>

**`formatTokens`** · `src/stats.ts:116-118` · function · ×1 files · ×6 uses

```ts
export function formatTokens(n: number): string
```

Format token counts like Pi's status line (e.g. "1.2k", "340")

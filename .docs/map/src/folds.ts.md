# `src/folds.ts`

Conversation folding: the session model replaces finished topics of the conversation with summaries it writes itself,…

## Directory

- [`src/`](../src.md)

## Imported by

- [`index.ts`](../index.ts.md)
- [`src/query-tool.ts`](query-tool.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`CONTEXT_FOLD_TOOL_NAME`](#interface-CONTEXT_FOLD_TOOL_NAME) | constant | ×1 | ×2 |  | `src/folds.ts:21` |
| [`FOLD_SYSTEM_PROMPT`](#interface-FOLD_SYSTEM_PROMPT) | constant | ×1 | ×1 |  | `src/folds.ts:368-383` |
| [`annotateFoldNote`](#interface-annotateFoldNote) | function | ×1 | ×1 | Asks for a fold when the context is above the threshold, on the newest user message or tool result. | `src/folds.ts:228-238` |
| [`applyFolds`](#interface-applyFolds) | function | ×1 | ×1 | Rewrites the request: each top-level fold's turns become one user message with its text, and the fold messages… | `src/folds.ts:133-181` |
| [`foldsWaiting`](#interface-foldsWaiting) | constant | ×1 | ×1 | True when a fold was written after the latest user message, so it applies only with the next one. | `src/folds.ts:123-126` |
| [`registerFoldTool`](#interface-registerFoldTool) | function | ×1 | ×1 |  | `src/folds.ts:385-434` |
| [`stripFoldArguments`](#interface-stripFoldArguments) | function | ×1 | ×1 | Drops the summaries from context_fold calls: the fold message carries them, once. | `src/folds.ts:210-225` |
| [`tagTurns`](#interface-tagTurns) | function | ×1 | ×1 | Appends `[turn qN]` to each user message of the request. | `src/folds.ts:195-207` |
| [`turnNumbers`](#interface-turnNumbers) | function | ×1 | ×1 | Turn numbers by user-message timestamp, in branch order. | `src/folds.ts:59-65` |
| [`unfold`](#interface-unfold) | function | ×1 | ×1 | A fold unfolded one level: an epoch lists its children and raw turns, a qa fold its turns as text. | `src/folds.ts:335-366` |
| [`CUSTOM_TYPE_FOLD`](#interface-CUSTOM_TYPE_FOLD) | constant | ×0 | ×0 |  | `src/folds.ts:22` |
| [`FOLD_EPOCH_BUDGET_CHARS`](#interface-FOLD_EPOCH_BUDGET_CHARS) | constant | ×0 | ×0 | Epoch summaries beyond this many characters, oldest first, shrink to title and ledger. | `src/folds.ts:28` |
| [`FOLD_RAW_TURNS`](#interface-FOLD_RAW_TURNS) | constant | ×0 | ×0 | The newest user turns are never folded: they hold the task in progress. | `src/folds.ts:24` |
| [`FOLD_THRESHOLD_TOKENS`](#interface-FOLD_THRESHOLD_TOKENS) | constant | ×0 | ×0 | Above this many context tokens the model is asked to fold finished topics. | `src/folds.ts:26` |
| [`FoldDetails`](#interface-FoldDetails) | interface | ×0 | ×0 |  | `src/folds.ts:35-53` |
| [`FoldRequest`](#interface-FoldRequest) | interface | ×0 | ×0 |  | `src/folds.ts:240-247` |
| [`LedgerEntry`](#interface-LedgerEntry) | interface | ×0 | ×0 |  | `src/folds.ts:30-33` |
| [`charsOf`](#interface-charsOf) | constant | ×0 | ×0 |  | `src/folds.ts:115` |
| [`coveredMessages`](#interface-coveredMessages) | function | ×0 | ×0 | The messages a fold covers on the branch: its first user message up to the next user message after its last. | `src/folds.ts:325-332` |
| [`foldText`](#interface-foldText) | function | ×0 | ×0 | The text that stands in for a fold's turns in the request. | `src/folds.ts:99-107` |
| [`foldsOf`](#interface-foldsOf) | function | ×0 | ×0 | Folds carried by fold-message details, oldest first. One message holds every fold of one call (`{folds: [...]}`); older… | `src/folds.ts:72-83` |
| [`foldsOnBranch`](#interface-foldsOnBranch) | function | ×0 | ×0 | Every fold on the branch, oldest first. | `src/folds.ts:86-88` |
| [`planFolds`](#interface-planFolds) | function | ×0 | ×0 | Checks fold requests against the branch and turns them into fold details, or returns why not. All requests of one call… | `src/folds.ts:253-322` |
| [`topLevel`](#interface-topLevel) | function | ×0 | ×0 | Folds no epoch covers, ordered by their first turn. | `src/folds.ts:91-94` |

<a id="interface-CONTEXT_FOLD_TOOL_NAME"></a>

**`CONTEXT_FOLD_TOOL_NAME`** · `src/folds.ts:21` · constant · ×1 files · ×2 uses

```ts
export const CONTEXT_FOLD_TOOL_NAME
```

<a id="interface-FOLD_SYSTEM_PROMPT"></a>

**`FOLD_SYSTEM_PROMPT`** · `src/folds.ts:368-383` · constant · ×1 files · ×1 uses

```ts
export const FOLD_SYSTEM_PROMPT
```

<a id="interface-annotateFoldNote"></a>

**`annotateFoldNote`** · `src/folds.ts:228-238` · function · ×1 files · ×1 uses

```ts
export function annotateFoldNote(messages: any[], tokens: number | null | undefined, threshold = FOLD_THRESHOLD_TOKENS): any[]
```

Asks for a fold when the context is above the threshold, on the newest user message or tool result.

<a id="interface-applyFolds"></a>

**`applyFolds`** · `src/folds.ts:133-181` · function · ×1 files · ×1 uses

```ts
export function applyFolds(messages: any[]): any[]
```

Rewrites the request: each top-level fold's turns become one user message with its text, and the fold messages
themselves leave their own position. Folds whose first or last user message is not in the request (an older
compaction cut it) are skipped. Returns `messages` unchanged when there is nothing to fold.

<a id="interface-foldsWaiting"></a>

**`foldsWaiting`** · `src/folds.ts:123-126` · constant · ×1 files · ×1 uses

```ts
export const foldsWaiting
```

True when a fold was written after the latest user message, so it applies only with the next one.

<a id="interface-registerFoldTool"></a>

**`registerFoldTool`** · `src/folds.ts:385-434` · function · ×1 files · ×1 uses

```ts
export function registerFoldTool(pi: ExtensionAPI): void
```

<a id="interface-stripFoldArguments"></a>

**`stripFoldArguments`** · `src/folds.ts:210-225` · function · ×1 files · ×1 uses

```ts
export function stripFoldArguments(messages: any[]): any[]
```

Drops the summaries from context_fold calls: the fold message carries them, once.

<a id="interface-tagTurns"></a>

**`tagTurns`** · `src/folds.ts:195-207` · function · ×1 files · ×1 uses

```ts
export function tagTurns(messages: any[], numbers: Map<number, number>): any[]
```

Appends `[turn qN]` to each user message of the request.

<a id="interface-turnNumbers"></a>

**`turnNumbers`** · `src/folds.ts:59-65` · function · ×1 files · ×1 uses

```ts
export function turnNumbers(branch: any[]): Map<number, number>
```

Turn numbers by user-message timestamp, in branch order.

<a id="interface-unfold"></a>

**`unfold`** · `src/folds.ts:335-366` · function · ×1 files · ×1 uses

```ts
export function unfold(branch: any[], id: string): string | undefined
```

A fold unfolded one level: an epoch lists its children and raw turns, a qa fold its turns as text.

<a id="interface-CUSTOM_TYPE_FOLD"></a>

**`CUSTOM_TYPE_FOLD`** · `src/folds.ts:22` · constant · ×0 files · ×0 uses

```ts
export const CUSTOM_TYPE_FOLD
```

<a id="interface-FOLD_EPOCH_BUDGET_CHARS"></a>

**`FOLD_EPOCH_BUDGET_CHARS`** · `src/folds.ts:28` · constant · ×0 files · ×0 uses

```ts
export const FOLD_EPOCH_BUDGET_CHARS
```

Epoch summaries beyond this many characters, oldest first, shrink to title and ledger.

<a id="interface-FOLD_RAW_TURNS"></a>

**`FOLD_RAW_TURNS`** · `src/folds.ts:24` · constant · ×0 files · ×0 uses

```ts
export const FOLD_RAW_TURNS
```

The newest user turns are never folded: they hold the task in progress.

<a id="interface-FOLD_THRESHOLD_TOKENS"></a>

**`FOLD_THRESHOLD_TOKENS`** · `src/folds.ts:26` · constant · ×0 files · ×0 uses

```ts
export const FOLD_THRESHOLD_TOKENS
```

Above this many context tokens the model is asked to fold finished topics.

<a id="interface-FoldDetails"></a>

**`FoldDetails`** · `src/folds.ts:35-53` · interface · ×0 files · ×0 uses

```ts
export interface FoldDetails
```

<a id="interface-FoldRequest"></a>

**`FoldRequest`** · `src/folds.ts:240-247` · interface · ×0 files · ×0 uses

```ts
export interface FoldRequest
```

<a id="interface-LedgerEntry"></a>

**`LedgerEntry`** · `src/folds.ts:30-33` · interface · ×0 files · ×0 uses

```ts
export interface LedgerEntry
```

<a id="interface-charsOf"></a>

**`charsOf`** · `src/folds.ts:115` · constant · ×0 files · ×0 uses

```ts
export const charsOf
```

<a id="interface-coveredMessages"></a>

**`coveredMessages`** · `src/folds.ts:325-332` · function · ×0 files · ×0 uses

```ts
export function coveredMessages(branch: any[], fold: FoldDetails): any[]
```

The messages a fold covers on the branch: its first user message up to the next user message after its last.

<a id="interface-foldText"></a>

**`foldText`** · `src/folds.ts:99-107` · function · ×0 files · ×0 uses

```ts
export function foldText(fold: FoldDetails, superseded: Set<string>, brief = false): string
```

The text that stands in for a fold's turns in the request.

<a id="interface-foldsOf"></a>

**`foldsOf`** · `src/folds.ts:72-83` · function · ×0 files · ×0 uses

```ts
export function foldsOf(detailsList: any[]): FoldDetails[]
```

Folds carried by fold-message details, oldest first. One message holds every fold of one call (`{folds: [...]}`);
older sessions hold one fold per message. A later fold with the same id replaces an earlier one: sessions written
while folds were steered one by one could plan the same ids twice, and the later plan is the consistent one.

<a id="interface-foldsOnBranch"></a>

**`foldsOnBranch`** · `src/folds.ts:86-88` · function · ×0 files · ×0 uses

```ts
export function foldsOnBranch(branch: any[]): FoldDetails[]
```

Every fold on the branch, oldest first.

<a id="interface-planFolds"></a>

**`planFolds`** · `src/folds.ts:253-322` · function · ×0 files · ×0 uses

```ts
export function planFolds(
  branch: any[],
  requests: FoldRequest[],
  entries: any[] = branch,
  pending: FoldDetails[] = [],
): { folds: FoldDetails[] } | { error: string }
```

Checks fold requests against the branch and turns them into fold details, or returns why not. All requests of one
call are checked together: either all are made or none.

<a id="interface-topLevel"></a>

**`topLevel`** · `src/folds.ts:91-94` · function · ×0 files · ×0 uses

```ts
export function topLevel(folds: FoldDetails[]): FoldDetails[]
```

Folds no epoch covers, ordered by their first turn.

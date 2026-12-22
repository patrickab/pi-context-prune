# `src/reminder.ts`

Unpruned tool-call count reminder.

## Directory

- [`src/`](../src.md)

## Imports

- [`src/indexer.ts`](indexer.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`annotateWithUnprunedCount`](#interface-annotateWithUnprunedCount) | function | ×1 | ×1 | Returns the message list with a `&lt;pruner-note>` appended to the user messages that carry one, or `messages` itself when… | `src/reminder.ts:67-82` |
| [`REMINDER_FIRST`](#interface-REMINDER_FIRST) | constant | ×0 | ×0 | Unpruned calls before the first note, and between one note and the next. | `src/reminder.ts:41` |
| [`REMINDER_STEP`](#interface-REMINDER_STEP) | constant | ×0 | ×0 |  | `src/reminder.ts:42` |

<a id="interface-annotateWithUnprunedCount"></a>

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

<a id="interface-REMINDER_FIRST"></a>

**`REMINDER_FIRST`** · `src/reminder.ts:41` · constant · ×0 files · ×0 uses

```ts
export const REMINDER_FIRST
```

Unpruned calls before the first note, and between one note and the next.

<a id="interface-REMINDER_STEP"></a>

**`REMINDER_STEP`** · `src/reminder.ts:42` · constant · ×0 files · ×0 uses

```ts
export const REMINDER_STEP
```

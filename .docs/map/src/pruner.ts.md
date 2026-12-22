# `src/pruner.ts`

?

## Directory

- [`src/`](../src.md)

## Imports

- [`src/indexer.ts`](indexer.ts.md)
- [`src/types.ts`](types.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`annotateWithRefs`](#interface-annotateWithRefs) | function | ×1 | ×1 | Appends `[ref tN]` to each pending tool result, the short ref it will get when pruned, so a summary written by the… | `src/pruner.ts:60-75` |
| [`pruneMessages`](#interface-pruneMessages) | function | ×1 | ×1 | Shrinks summarized tool calls in the `context` event message array to stubs. | `src/pruner.ts:22-53` |
| [`PRUNED_RESULT_TEXT`](#interface-PRUNED_RESULT_TEXT) | constant | ×0 | ×0 | What a pruned tool result says in context: its content lives in the session index. | `src/pruner.ts:5` |

<a id="interface-annotateWithRefs"></a>

**`annotateWithRefs`** · `src/pruner.ts:60-75` · function · ×1 files · ×1 uses

```ts
export function annotateWithRefs(messages: any[], refs: Map<string, string>): any[]
```

Appends `[ref tN]` to each pending tool result, the short ref it will get when pruned, so a summary written by
the session model can cite its sources. A result's ref stays the same from its first request until its prune:
the prompt-cache prefix is not disturbed.

<a id="interface-pruneMessages"></a>

**`pruneMessages`** · `src/pruner.ts:22-53` · function · ×1 files · ×1 uses

```ts
export function pruneMessages(messages: any[], indexer: ToolCallIndexer): any[]
```

Shrinks summarized tool calls in the `context` event message array to stubs.

- A summarized tool call keeps its name and id, its arguments become `{}`: a Write's file content or a long
  command would otherwise stay in context after its result is gone.
- Its result keeps its place with `[pruned]` as content. Removing the result instead leaves a tool call without
  result, which Pi answers with a synthetic "No result provided" error in every later request.
- A `context_prune` call loses its `summary` argument: the summary message carries it, once.
- An assistant message with a summarized tool call loses its thinking: the summary keeps the conclusions, and
  stale reasoning would otherwise outlive the facts it was based on. The last assistant message keeps its
  thinking: Anthropic requires it there while a tool loop runs, and Pi drops earlier thinking itself on model
  switches, so providers accept the omission.

Messages are cloned where they change; Pi's event payload is not mutated.

<a id="interface-PRUNED_RESULT_TEXT"></a>

**`PRUNED_RESULT_TEXT`** · `src/pruner.ts:5` · constant · ×0 files · ×0 uses

```ts
export const PRUNED_RESULT_TEXT
```

What a pruned tool result says in context: its content lives in the session index.

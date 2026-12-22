# `src/tree-browser.ts`

?

## Directory

- [`src/`](../src.md)

## Imports

- [`src/indexer.ts`](indexer.ts.md)
- [`src/summary-refs.ts`](summary-refs.ts.md)
- [`src/types.ts`](types.ts.md)

## Imported by

- [`src/commands.ts`](commands.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`TreeBrowser`](#interface-TreeBrowser) | class | ×1 | ×1 |  | `src/tree-browser.ts:175-381` |
| [`buildPruneTree`](#interface-buildPruneTree) | function | ×1 | ×1 | Scans the current session branch for prune-summary entries and builds a foldable tree where each summary is a parent… | `src/tree-browser.ts:93-152` |

<a id="interface-TreeBrowser"></a>

**`TreeBrowser`** · `src/tree-browser.ts:175-381` · class · ×1 files · ×1 uses

```ts
export class TreeBrowser implements Component
```

<a id="interface-buildPruneTree"></a>

**`buildPruneTree`** · `src/tree-browser.ts:93-152` · function · ×1 files · ×1 uses

```ts
export function buildPruneTree(
  ctx: ExtensionCommandContext,
  indexer: ToolCallIndexer,
): TreeNode[]
```

Scans the current session branch for prune-summary entries and builds a
foldable tree where each summary is a parent node and its pruned tool calls
are children.  Tool call records are looked up via the indexer.

Each node carries a `charCount` so the UI can show how many characters the
summary replaced (making it obvious whether pruning is saving space).

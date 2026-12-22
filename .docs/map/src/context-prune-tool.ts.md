# `src/context-prune-tool.ts`

Registers the context_prune tool: the model replaces its finished tool calls in context with a summary it writes…

## Directory

- [`src/`](../src.md)

## Imports

- [`src/types.ts`](types.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`registerContextPruneTool`](#interface-registerContextPruneTool) | function | ×1 | ×1 |  | `src/context-prune-tool.ts:21-75` |

<a id="interface-registerContextPruneTool"></a>

**`registerContextPruneTool`** · `src/context-prune-tool.ts:21-75` · function · ×1 files · ×1 uses

```ts
export function registerContextPruneTool(
  pi: ExtensionAPI,
  flushFn: (ctx: ExtensionContext, options?: FlushOptions) => Promise<FlushResult>,
): void
```

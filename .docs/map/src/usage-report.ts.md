# `src/usage-report.ts`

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
| [`UsageSession`](#interface-UsageSession) | type | ×1 | ×2 | The extension context exposes a read-only session manager type, but the runtime manager supports appendUsage. Capture… | `src/usage-report.ts:7-8` |
| [`reportSummarizerUsage`](#interface-reportSummarizerUsage) | function | ×1 | ×1 | Record one summarizer LLM call as a Pi `type: "usage"` session entry so Pi's footer, `/session`, and pi-stats (>=0.5.0,… | `src/usage-report.ts:20-39` |

<a id="interface-UsageSession"></a>

**`UsageSession`** · `src/usage-report.ts:7-8` · type · ×1 files · ×2 uses

```ts
export type UsageSession
```

The extension context exposes a read-only session manager type, but the runtime
manager supports appendUsage. Capture it before any async provider work.

<a id="interface-reportSummarizerUsage"></a>

**`reportSummarizerUsage`** · `src/usage-report.ts:20-39` · function · ×1 files · ×1 uses

```ts
export function reportSummarizerUsage(
  session: UsageSession,
  response: AssistantMessage,
  batch: CapturedBatch,
  notifyError: (error: unknown) => void,
): void
```

Record one summarizer LLM call as a Pi `type: "usage"` session entry so Pi's
footer, `/session`, and pi-stats (>=0.5.0, which reads Pi usage entries directly)
all see the spend exactly once.

Called from the `onUsage` hook in summarizer.ts, which fires as soon as the
provider returns a final AssistantMessage — before any stopReason check, text
extraction, or throw/null return — so failed, oversized, and aborted-with-usage
calls are all billed. Errors are reported via notifyError and never fail a prune.

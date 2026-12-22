# `src/config.ts`

Settings schema and persistence for context-prune, built on pi-extension-settings-tui.

## Directory

- [`src/`](../src.md)

## Imports

- [`src/types.ts`](types.ts.md)

## Imported by

- [`index.ts`](../index.ts.md)
- [`src/commands.ts`](commands.ts.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`formatSummarizerModel`](#interface-formatSummarizerModel) | function | ×2 | ×3 |  | `src/config.ts:56-59` |
| [`SETTINGS_PATH`](#interface-SETTINGS_PATH) | constant | ×1 | ×1 | Path to the extension's global settings file. | `src/config.ts:33` |
| [`contextPruneSettingsSchema`](#interface-contextPruneSettingsSchema) | constant | ×1 | ×1 |  | `src/config.ts:98-297` |
| [`createPrunerSettingsStore`](#interface-createPrunerSettingsStore) | function | ×1 | ×1 |  | `src/config.ts:299-306` |
| [`hasGlobalSettingsFile`](#interface-hasGlobalSettingsFile) | function | ×1 | ×1 | Whether the global settings file exists on disk. Its keys cannot tell: the store writes override-only diffs, so an… | `src/config.ts:39-41` |
| [`loadConfig`](#interface-loadConfig) | function | ×1 | ×1 | Reads effective config from ~/.pi/agent/context-prune/settings.json (+ trusted project overrides) or defaults on error. | `src/config.ts:324-337` |
| [`patchConfig`](#interface-patchConfig) | function | ×1 | ×7 | Patches specific config keys via CLI subcommands. If the current project is trusted and already overrides any patched… | `src/config.ts:361-391` |
| [`loadConfigWithMeta`](#interface-loadConfigWithMeta) | function | ×0 | ×0 | Loads effective config (defaults -> global -> trusted project), optionally persisting in-place v2->v3 migrations. | `src/config.ts:309-321` |
| [`saveConfig`](#interface-saveConfig) | function | ×0 | ×0 | Persists override diffs for the given config to the target scope (defaults to global). | `src/config.ts:340-354` |

<a id="interface-formatSummarizerModel"></a>

**`formatSummarizerModel`** · `src/config.ts:56-59` · function · ×2 files · ×3 uses

```ts
export function formatSummarizerModel(selection: ModelSelection | null): string
```

<a id="interface-SETTINGS_PATH"></a>

**`SETTINGS_PATH`** · `src/config.ts:33` · constant · ×1 files · ×1 uses

```ts
export const SETTINGS_PATH
```

Path to the extension's global settings file.

<a id="interface-contextPruneSettingsSchema"></a>

**`contextPruneSettingsSchema`** · `src/config.ts:98-297` · constant · ×1 files · ×1 uses

```ts
export const contextPruneSettingsSchema
```

<a id="interface-createPrunerSettingsStore"></a>

**`createPrunerSettingsStore`** · `src/config.ts:299-306` · function · ×1 files · ×1 uses

```ts
export function createPrunerSettingsStore(
  options?: SettingsStoreOptions,
): SettingsStore<typeof contextPruneSettingsSchema.fields>
```

<a id="interface-hasGlobalSettingsFile"></a>

**`hasGlobalSettingsFile`** · `src/config.ts:39-41` · function · ×1 files · ×1 uses

```ts
export function hasGlobalSettingsFile(): boolean
```

Whether the global settings file exists on disk.
Its keys cannot tell: the store writes override-only diffs, so an existing file may omit `enabled`.

<a id="interface-loadConfig"></a>

**`loadConfig`** · `src/config.ts:324-337` · function · ×1 files · ×1 uses

```ts
export async function loadConfig(
  options?: {
    readonly cwd?: string;
    readonly trustedProject?: boolean;
    readonly persistMigration?: boolean;
  },
): Promise<ContextPruneConfig>
```

Reads effective config from ~/.pi/agent/context-prune/settings.json (+ trusted project overrides) or defaults on error.

<a id="interface-patchConfig"></a>

**`patchConfig`** · `src/config.ts:361-391` · function · ×1 files · ×7 uses

```ts
export async function patchConfig(
  partial: Partial<ContextPruneConfig>,
  options?: {
    readonly cwd?: string;
    readonly scope?: SettingsScope;
    readonly trustedProject?: boolean;
  },
): Promise<{ config: ContextPruneConfig; scope: SettingsScope }>
```

Patches specific config keys via CLI subcommands.
If the current project is trusted and already overrides any patched key, updates project scope
so the command takes immediate effect; otherwise writes to global scope.

<a id="interface-loadConfigWithMeta"></a>

**`loadConfigWithMeta`** · `src/config.ts:309-321` · function · ×0 files · ×0 uses

```ts
export async function loadConfigWithMeta(
  options?: {
    readonly cwd?: string;
    readonly trustedProject?: boolean;
    readonly persistMigration?: boolean;
  },
): Promise<LoadedSettings<ContextPruneConfig>>
```

Loads effective config (defaults -> global -> trusted project), optionally persisting in-place v2->v3 migrations.

<a id="interface-saveConfig"></a>

**`saveConfig`** · `src/config.ts:340-354` · function · ×0 files · ×0 uses

```ts
export async function saveConfig(
  config: ContextPruneConfig,
  options?: {
    readonly cwd?: string;
    readonly scope?: SettingsScope;
    readonly trustedProject?: boolean;
  },
): Promise<void>
```

Persists override diffs for the given config to the target scope (defaults to global).

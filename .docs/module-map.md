# Module map

?

## Tree

```text
.
├── .agents/                                      ?
│   ├── investigations/                           ?
│   │   ├── 000-pi-default-pruner.md              ?
│   │   └── 001-future-features.md                ?
│   ├── plans/                                    ?
│   │   ├── .gitkeep                              ?
│   │   ├── 014-meaningful-summary-titles.md      ?
│   │   ├── 019-toggle-prune-status-line.md       ?
│   │   ├── 021-pruner-now-loader-and-batching-mode.md  ?
│   │   ├── 022-multi-batch-progress-loader.md    ?
│   │   ├── 027-commit-and-patch-release.md       ?
│   │   ├── 032-remove-release-skill-from-package.md  ?
│   │   ├── 034-fix-npm-trusted-publishing-release.md  ?
│   │   ├── 039-sync-main-commit-and-release.md   ?
│   │   ├── 044-readme-npm-badges.md              ?
│   │   ├── 046-report-summarizer-usage-to-pi.md  ?
│   │   ├── 049-configurable-status-detail.md     ?
│   │   ├── 050-nerd-font-status-icons.md         ?
│   │   ├── 051-status-changelog-and-minor-release.md  ?
│   │   ├── 052-configurable-batch-execution-mode.md  ?
│   │   └── archived/                             ?
│   │       ├── 000-context-prune-extension-initial-version.md  ?
│   │       ├── 000-rename-pruner-settings.md     ?
│   │       ├── 002-add-agent-message-prune-on-mode.md  ?
│   │       ├── 003-add-agentic-auto-prune-mode.md  ?
│   │       ├── 004-add-summarizer-usage-tracking.md  ?
│   │       ├── 005-add-pruner-tree-subcommand.md  ?
│   │       ├── 006-rewrite-readme-mode-tradeoffs.md  ?
│   │       ├── 007-update-help-text-cache-guidance.md  ?
│   │       ├── 008-add-settings-mode-guidance.md  ?
│   │       ├── 009-investigate-pruner-now-during-streaming.md  ?
│   │       ├── 010-add-pruner-tree-summary-overlay.md  ?
│   │       ├── 011-fix-pruner-tree-ctrl-o.md     ?
│   │       ├── 012-enlarge-pruner-summary-overlay-markdown.md  ?
│   │       ├── 013-expand-pruning-doc-index-query-flow.md  ?
│   │       ├── 014-add-summarizer-thinking-level.md  ?
│   │       ├── 014-fix-stale-context-flush.md    ?
│   │       ├── 015-test-context-prune-with-batch-tool-calls.md  ?
│   │       ├── 016-update-agentic-auto-prompt-guidance.md  ?
│   │       ├── 017-commit-and-push-existing-repo-changes.md  ?
│   │       ├── 018-add-release-skill-and-command.md  ?
│   │       ├── 019-skip-oversized-prune-summaries.md  ?
│   │       ├── 020-document-and-push-oversized-prune-skip.md  ?
│   │       └── 021-add-unpruned-toolcall-count-reminder.md  ?
│   ├── prompts/                                  ?
│   │   └── .gitkeep                              ?
│   └── skills/                                   ?
│       ├── planning/                             ?
│       │   └── SKILL.md                          ?
│       └── release/                              ?
│           └── SKILL.md                          ?
├── .github/                                      ?
│   └── workflows/                                ?
│       └── release.yml                           ?
├── .gitignore                                    ?
├── .npmignore                                    ?
├── AGENTS.md                                     ?
├── CHANGELOG.md                                  ?
├── LICENSE                                       ?
├── PRUNING.md                                    ?
├── README.md                                     ?
├── assets/                                       ?
│   ├── banner-vertical.png                       ?
│   ├── banner-vertical.svg                       ?
│   ├── banner.png                                ?
│   ├── banner.svg                                ?
│   ├── icon.png                                  ?
│   └── icon.svg                                  ?
├── cliff.toml                                    git-cliff configuration: https://git-cliff.org/docs/configuration
├── factory.yaml                                  Agent factory settings for pi-context-prune, a Pi package installed from git (pi update).
├── index.ts                                      context-prune — Pi extension entry point
├── package.json                                  ?
├── scripts/                                      ?
│   ├── check-package.mjs                         ?
│   ├── release.mjs                               ?
│   ├── test-folds.mjs                            Conversation folding: turn refs, fold rules (raw window, no partial overlap, two tiers), ledger supersede, the request…
│   ├── test-missing-settings.mjs                 A session that starts without the global settings file runs with the defaults (pruning off) and would resend its whole…
│   ├── test-own-summary.mjs                      context_prune with a `summary` written by the session model: the extension runs against a fake Pi with a session branch…
│   ├── test-reminder.mjs                         The unpruned-count reminder: notes are rare, and a note never moves or changes once it is placed, so the provider's…
│   ├── test-status.mjs                           ?
│   ├── test-summary-refs.mjs                     A summary tells the model in its first line that the pruner wrote it, and the display strips that line again.
│   └── test-usage.mjs                            ?
├── src/                                          ?
│   ├── batch-capture.ts                          ?
│   ├── commands.ts                               ?
│   ├── config.ts                                 Settings schema and persistence for context-prune, built on pi-extension-settings-tui.
│   ├── context-prune-tool.ts                     Registers the context_prune tool: the model replaces its finished tool calls in context with a summary it writes…
│   ├── folds.ts                                  Conversation folding: the session model replaces finished topics of the conversation with summaries it writes itself,…
│   ├── frontier.ts                               ?
│   ├── indexer.ts                                ?
│   ├── progress-text.ts                          ?
│   ├── pruner.ts                                 ?
│   ├── query-tool.ts                             ?
│   ├── reminder.ts                               Unpruned tool-call count reminder.
│   ├── stats.ts                                  ?
│   ├── summarizer.ts                             ?
│   ├── summary-refs.ts                           ?
│   ├── tree-browser.ts                           ?
│   ├── types.ts                                  Shared types for the context-prune extension.
│   └── usage-report.ts                           ?
└── tsconfig.json                                 ?
```

## Pages

- [`.agents/`](map/.agents.md)
- [`.github/`](map/.github.md)
- [`.gitignore`](map/.gitignore.md)
- [`.npmignore`](map/.npmignore.md)
- [`AGENTS.md`](map/AGENTS.md.md)
- [`CHANGELOG.md`](map/CHANGELOG.md.md)
- [`LICENSE`](map/LICENSE.md)
- [`PRUNING.md`](map/PRUNING.md.md)
- [`README.md`](map/README.md.md)
- [`assets/`](map/assets.md)
- [`cliff.toml`](map/cliff.toml.md)
- [`factory.yaml`](map/factory.yaml.md)
- [`index.ts`](map/index.ts.md)
- [`package.json`](map/package.json.md)
- [`scripts/`](map/scripts.md)
- [`src/`](map/src.md)
- [`tsconfig.json`](map/tsconfig.json.md)

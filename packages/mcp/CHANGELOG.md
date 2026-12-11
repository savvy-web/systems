# @savvy-web/mcp

## 3.7.8

### Bug Fixes

- `biome_check` no longer promises Biome's stderr when Biome could not start, was killed or overflowed its output cap; only a failing exit status carries it [#974][#974]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.17.2 | 0.18.0 |
| @effected/commands | dependency | updated | 0.26.0 | 0.27.0 |
| @effected/git | dependency | updated | 0.45.0 | 0.46.0 |
| @effected/markdown | dependency | updated | 0.38.0 | 0.39.0 |
| @effected/markdown-lint | dependency | updated | 0.5.1 | 0.5.2 |
| @effected/mcp-kit | dependency | updated | 0.23.0 | 0.23.1 |
| @effected/npm | dependency | updated | 0.38.1 | 0.39.0 |
| @effected/workspaces | dependency | updated | 0.52.2 | 0.52.3 |
| @savvy-web/silk-effects | dependency | updated | 15.0.4 | 15.0.5 |

[#974][#974]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#974]: https://github.com/savvy-web/systems/pull/974

## 3.7.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.17.0 | 0.17.2 |
| @effected/git | dependency | updated | 0.44.0 | 0.45.0 |
| @effected/npm | dependency | updated | 0.38.0 | 0.38.1 |
| @effected/workspaces | dependency | updated | 0.52.0 | 0.52.2 |
| @savvy-web/silk-effects | dependency | updated | 15.0.3 | 15.0.4 |

[#968][#968]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#968]: https://github.com/savvy-web/systems/pull/968

## 3.7.6

### Refactoring

- `repos_inspect` in `gitmodules` mode reads `.gitmodules` through `@effected/files`' `AtomicFile.readFileStringOption`. A missing file still reports no entries, and any other read failure is still a typed failure [#963][#963]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.16.0 | 0.17.0 |
| @effected/git | dependency | updated | 0.43.0 | 0.44.0 |
| @effected/kit | dependency | updated | 0.21.0 | 0.22.0 |
| @effected/mcp-kit | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/npm | dependency | updated | 0.37.2 | 0.38.0 |
| @effected/templates | dependency | updated | 0.23.2 | 0.24.0 |
| @effected/workspaces | dependency | updated | 0.51.2 | 0.52.0 |
| @savvy-web/silk-effects | dependency | updated | 15.0.2 | 15.0.3 |
| @effected/files | dependency | added | — | 0.13.0 |

[#963][#963]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#963]: https://github.com/savvy-web/systems/pull/963

## 3.7.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.2.0 | 4.2.1 |
| @effected/kit | dependency | updated | 0.20.0 | 0.21.0 |
| @effected/mcp-kit | dependency | updated | 0.21.0 | 0.22.0 |
| effect | dependency | updated | 4.2.0 | 4.2.1 |

[#959][#959]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#959]: https://github.com/savvy-web/systems/pull/959

## 3.7.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.15.0 | 0.16.0 |
| @effected/commands | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/git | dependency | updated | 0.42.0 | 0.43.0 |
| @effected/kit | dependency | updated | 0.19.0 | 0.20.0 |
| @effected/markdown | dependency | updated | 0.37.0 | 0.38.0 |
| @effected/markdown-lint | dependency | updated | 0.5.0 | 0.5.1 |
| @effected/mcp-kit | dependency | updated | 0.20.0 | 0.21.0 |
| @effected/npm | dependency | updated | 0.37.1 | 0.37.2 |
| @effected/templates | dependency | updated | 0.23.1 | 0.23.2 |
| @effected/workspaces | dependency | updated | 0.51.1 | 0.51.2 |
| @effected/yaml | dependency | updated | 0.33.0 | 0.34.0 |
| @savvy-web/silk-effects | dependency | updated | 15.0.1 | 15.0.2 |

[#955][#955]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#955]: https://github.com/savvy-web/systems/pull/955

## 3.7.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.14.0 | 0.15.0 |
| @effected/commands | dependency | updated | 0.23.0 | 0.25.0 |
| @effected/git | dependency | updated | 0.40.0 | 0.42.0 |
| @effected/github | dependency | updated | 0.36.0 | 0.38.0 |
| @effected/jsonc | dependency | updated | 0.26.0 | 0.27.0 |
| @effected/kit | dependency | updated | 0.17.0 | 0.19.0 |
| @effected/markdown | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/markdown-lint | dependency | updated | 0.4.0 | 0.5.0 |
| @effected/mcp-kit | dependency | updated | 0.18.0 | 0.20.0 |
| @effected/npm | dependency | updated | 0.36.0 | 0.37.1 |
| @effected/semver | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/templates | dependency | updated | 0.22.0 | 0.23.1 |
| @effected/toml | dependency | updated | 0.23.0 | 0.24.0 |
| @effected/workspaces | dependency | updated | 0.50.0 | 0.51.1 |
| @effected/yaml | dependency | updated | 0.32.0 | 0.33.0 |
| @savvy-web/silk-effects | dependency | updated | 15.0.0 | 15.0.1 |

[#951][#951]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#951]: https://github.com/savvy-web/systems/pull/951

## 3.7.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 14.2.1 | 15.0.0 |

## 3.7.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.7 | 4.2.0 |
| @effected/changesets | dependency | updated | 0.13.0 | 0.14.0 |
| @effected/commands | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/git | dependency | updated | 0.39.0 | 0.40.0 |
| @effected/github | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/jsonc | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/kit | dependency | updated | 0.16.0 | 0.17.0 |
| @effected/markdown | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/markdown-lint | dependency | updated | 0.3.5 | 0.4.0 |
| @effected/mcp-kit | dependency | updated | 0.17.0 | 0.18.0 |
| @effected/npm | dependency | updated | 0.35.1 | 0.36.0 |
| @effected/semver | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/templates | dependency | updated | 0.21.3 | 0.22.0 |
| @effected/toml | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/workspaces | dependency | updated | 0.49.9 | 0.50.0 |
| @effected/yaml | dependency | updated | 0.31.0 | 0.32.0 |
| @savvy-web/silk-effects | dependency | updated | 14.2.0 | 14.2.1 |
| effect | dependency | updated | 4.1.7 | 4.2.0 |

## 3.7.0

### Features

#### `cwd` selects the workspace

- Every workspace tool now runs against the workspace its `cwd` names, even when the server was started somewhere else, such as GitHub Copilot starting it in the plugin directory. `biome_check` follows an explicit `cwd` into a workspace when the server's own directory is not in one; a server inside a workspace still refuses a `cwd` outside it. Runtimes are built per workspace root and cached, and a call keeps its runtime until it finishes. `ToolsLayer` takes an optional second argument that builds the runtime for a root.

### Bug Fixes

- A tool call that omits `cwd` while the server's own directory is not a workspace now fails with a message telling the caller to pass `cwd` set to the project root, instead of a bare "no workspace root" error.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | dependency | updated | 0.38.0 | 0.39.0 |
| @effected/workspaces | dependency | updated | 0.49.8 | 0.49.9 |
| @savvy-web/silk-effects | dependency | updated | 14.1.0 | 14.2.0 |

## 3.6.11

### Bug Fixes

- Tool failure text now ends each part with a full stop before the next one begins. An `isError` result that read `git failed Retry.` now reads `git failed. Retry.`, so the engine's message, its detail and the remediation hint no longer run together. Refusals from `biome_check` and `repos_manage` read as before.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.9.0 | 0.13.0 |
| @effected/git | dependency | updated | 0.34.0 | 0.37.0 |
| @effected/kit | dependency | updated | 0.14.0 | 0.16.0 |
| @effected/markdown | dependency | updated | 0.32.0 | 0.35.0 |
| @effected/markdown-lint | dependency | updated | 0.3.2 | 0.3.5 |
| @effected/mcp-kit | dependency | updated | 0.15.2 | 0.17.0 |
| @effected/templates | dependency | updated | 0.20.1 | 0.21.3 |
| @effected/toml | dependency | updated | 0.20.0 | 0.22.0 |
| @effected/workspaces | dependency | updated | 0.49.3 | 0.49.7 |
| @savvy-web/silk-effects | dependency | updated | 14.0.3 | 14.1.0 |

## 3.6.10

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.6 | 4.1.6 |
| @effected/changesets | dependency | updated | 0.7.0 | 0.9.0 |
| @effected/markdown | dependency | updated | 0.30.0 | 0.32.0 |
| @effected/markdown-lint | dependency | updated | 0.3.0 | 0.3.2 |
| @effected/mcp-kit | dependency | updated | 0.15.1 | 0.15.2 |
| @effected/templates | dependency | updated | 0.20.0 | 0.20.1 |
| @effected/workspaces | dependency | updated | 0.49.2 | 0.49.2 |
| @effected/yaml | dependency | updated | 0.30.0 | 0.31.0 |
| @savvy-web/silk-effects | dependency | updated | 14.0.2 | 14.0.3 |
| effect | dependency | updated | 4.1.6 | 4.1.6 |

## 3.6.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.6.2 | 0.7.0 |
| @effected/markdown | dependency | updated | 0.29.0 | 0.30.0 |
| @effected/markdown-lint | dependency | updated | 0.2.0 | 0.3.0 |
| @savvy-web/silk-effects | dependency | updated | 14.0.1 | 14.0.2 |

## 3.6.8

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github | dependency | updated | 0.34.0 | 0.34.1 |
| @effected/workspaces | dependency | updated | 0.49.0 | 0.49.1 |

## 3.6.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.6.1 | 0.6.2 |
| @effected/git | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/github | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/workspaces | dependency | updated | 0.48.2 | 0.49.0 |
| @savvy-web/silk-effects | dependency | updated | 14.0.0 | 14.0.1 |

## 3.6.6

### Bug Fixes

- `localRegistrationDivergence` no longer calls a live registration stale. When local git config registers a submodule whose section `.gitmodules` still declares but the manifest does not, drift now reports a mid-add/remove transition with a non-destructive remedy (finish or revert the add/remove) instead of prescribing `deregister`. A registration absent from both `.gitmodules` and the manifest keeps the deregister remedy, now with a note that local git config is shared across branches, so switching back to a branch that still vendors the path is the cheaper fix.

- `ReposManager.deregister` now refuses a section `.gitmodules` still declares, and refuses rather than guesses when `.gitmodules` cannot be parsed. `savvy repos deregister` no longer offers such a registration in its picker, and the `repos_manage` description lists the new refusal.

- A registration backing a section that a manifest entry claims by its `path` under a diverged (re-slugged) name is reported as that entry's own divergence, with its canonical path and a re-vendor remedy, rather than as a transition pointing at an `orphanGitmodulesEntry` that does not exist. `deregister` refuses it with the same re-vendor remedy, and the picker never offers it.

* `savvy repos sync` prints a line for each repo it advanced onto a moved gitlink and a warning for each dirty repo it left behind, with a `savvy repos restore` hint. Either case suppresses the "all vendored repos up to date" line. The `repos_manage` sync result carries the new `advanced` and `skippedDirty` fields.
* `savvy repos sync` and `savvy repos pin` work from a linked git worktree.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.4 | 4.1.5 |
| @effected/git | dependency | updated | 0.32.0 | 0.33.0 |
| @effected/mcp-kit | dependency | updated | 0.15.0 | 0.15.1 |
| @effected/workspaces | dependency | updated | 0.48.1 | 0.48.2 |
| @savvy-web/silk-effects | dependency | updated | 13.0.1 | 14.0.0 |
| effect | dependency | updated | 4.1.4 | 4.1.5 |

## 3.6.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.6.0 | 0.6.1 |
| @effected/github | dependency | updated | 0.32.1 | 0.33.0 |
| @effected/npm | dependency | updated | 0.35.0 | 0.35.1 |
| @effected/workspaces | dependency | updated | 0.48.0 | 0.48.1 |
| @savvy-web/silk-effects | dependency | updated | 13.0.0 | 13.0.1 |

## 3.6.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.5.1 | 0.6.0 |
| @effected/commands | dependency | updated | 0.21.0 | 0.22.0 |
| @effected/workspaces | dependency | updated | 0.47.1 | 0.48.0 |
| @savvy-web/silk-effects | dependency | updated | 12.1.3 | 13.0.0 |
| @effected/npm | dependency | added | — | 0.35.0 |
| @effected/semver | dependency | added | — | 0.24.0 |

## 3.6.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.5.0 | 0.5.1 |
| @effected/workspaces | dependency | updated | 0.47.0 | 0.47.1 |
| @savvy-web/silk-effects | dependency | updated | 12.1.2 | 12.1.3 |

## 3.6.2

### Bug Fixes

- The `savvy` and `savvy-mcp` tools now pin their whole dependency closure exactly. A fresh install runs the same `effect`, `@effected/*` and in-repo package versions they were tested with, so a later Effect or kit patch can no longer change their behaviour or break them at import without a new release. `@savvy-web/silk`, `@savvy-web/cli`, `@savvy-web/mcp` and `@savvy-web/changelog` publish plain versions for every kit dependency and for `@savvy-web/silk-effects`. `@savvy-web/silk-effects` does the same for `@savvy-web/silk-core` and its regular kit dependencies.

- `@savvy-web/silk-effects` and `@savvy-web/silk-core` keep their `peerDependencies` as ranges, so code that imports them as libraries still shares one copy of `effect` and the kit with its host. `@savvy-web/mcp`, `@savvy-web/silk` and `@savvy-web/changelog` now also declare `@effected/jsonc`, `@effected/toml` and `@effected/yaml`, which `@effected/markdown` needs to read changeset front matter.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.3 | 4.1.4 |
| @effected/changesets | dependency | updated | ^0.4.1 | 0.5.0 |
| @effected/commands | dependency | updated | ^0.21.0 | 0.21.0 |
| @effected/git | dependency | updated | ^0.32.0 | 0.32.0 |
| @effected/github | dependency | updated | ^0.32.1 | 0.32.1 |
| @effected/kit | dependency | updated | ^0.14.0 | 0.14.0 |
| @effected/markdown | dependency | updated | ^0.29.0 | 0.29.0 |
| @effected/markdown-lint | dependency | updated | ^0.2.0 | 0.2.0 |
| @effected/mcp-kit | dependency | updated | ^0.15.0 | 0.15.0 |
| @effected/templates | dependency | updated | ^0.20.0 | 0.20.0 |
| @effected/workspaces | dependency | updated | ^0.46.0 | 0.47.0 |
| @savvy-web/silk-effects | dependency | updated | 12.1.1 | 12.1.2 |
| effect | dependency | updated | 4.1.3 | 4.1.4 |
| @effected/jsonc | dependency | added | — | 0.25.0 |
| @effected/toml | dependency | added | — | 0.20.0 |
| @effected/yaml | dependency | added | — | 0.30.0 |

## 3.6.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | ^0.4.0 | ^0.4.1 |
| @effected/github | dependency | updated | ^0.32.0 | ^0.32.1 |
| @effected/workspaces | dependency | updated | ^0.45.0 | ^0.46.0 |
| @savvy-web/silk-effects | dependency | updated | 12.1.0 | 12.1.1 |

## 3.6.0

### Features

- `changeset_validate` now reports the changeset front-matter rules (CF001-CF003) in addition to CSH001-CSH005
- `changeset_validate` checks front-matter package names against the workspace's packages (CF004)

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 12.0.0 | 12.1.0 |
| @effected/markdown | dependency | added | — | ^0.29.0 |
| @effected/markdown-lint | dependency | added | — | ^0.2.0 |

## 3.5.0

### Breaking Changes

- The `turbo_inspect` tool's default task is now `build` instead of `build:dev` for `cache` and `graph` modes. Pass `task: "build:dev"` to keep inspecting the dev build. [#871][#871]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ~4.1.2 | 4.1.3 |
| @effected/commands | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/git | dependency | updated | ^0.30.0 | ^0.32.0 |
| @effected/kit | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/mcp-kit | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/templates | dependency | updated | ^0.18.0 | ^0.20.0 |
| @effected/workspaces | dependency | updated | ^0.43.0 | ^0.45.0 |
| @savvy-web/silk-effects | dependency | updated | 11.0.2 | 12.0.0 |
| effect | dependency | updated | ~4.1.2 | 4.1.3 |
| @effected/changesets | dependency | added | — | ^0.4.0 |
| @effected/github | dependency | added | — | ^0.32.0 |

[#871][#871]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#871]: https://github.com/savvy-web/systems/pull/871

## 3.4.22

### Bug Fixes

- `biome_check` now refuses a path that doesn't exist yet when its parent is a symlink pointing outside the workspace. The containment check moved to `PathContainment.isWithin` from `@effected/kit`, which resolves links through the nearest existing ancestor; a new file under such a link used to pass because only its spelling was compared.

### Refactoring

- The tool handlers now receive their services through `McpToolkit.provideLifetime`, so each request gets what the runtime layer outputs and no build-time context. The runtime is still built once per server. [#865][#865]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/kit | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/mcp-kit | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/templates | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/workspaces | dependency | updated | ^0.42.0 | ^0.43.0 |
| @savvy-web/silk-effects | dependency | updated | 11.0.1 | 11.0.2 |

[#865][#865]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#865]: https://github.com/savvy-web/systems/pull/865

## 3.4.21

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/engine | dependency | removed | ^0.11.0 | — |
| @effected/mcp | dependency | removed | ^0.12.0 | — |
| @effect/platform-node | dependency | updated | ~4.1.1 | ~4.1.2 |
| @effected/commands | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/git | dependency | updated | ^0.29.0 | ^0.30.0 |
| @effected/templates | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/workspaces | dependency | updated | ^0.41.0 | ^0.42.0 |
| @savvy-web/silk-effects | dependency | updated | 11.0.0 | 11.0.1 |
| effect | dependency | updated | ~4.1.1 | ~4.1.2 |
| @effected/kit | dependency | added | — | ^0.12.0 |
| @effected/mcp-kit | dependency | added | — | ^0.13.0 |

[#862][#862]

### Maintenance

- Ported the MCP server onto the renamed kit libraries: `@effected/mcp` is now `@effected/mcp-kit` and `@effected/engine` is now `@effected/kit`. The ten tools, their schemas and the wire format are unchanged. [#862][#862]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#862]: https://github.com/savvy-web/systems/pull/862

## 3.4.20

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.7 | ~4.1.1 |
| @effected/commands | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/engine | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/git | dependency | updated | ^0.27.0 | ^0.29.0 |
| @effected/mcp | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/templates | dependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/workspaces | dependency | updated | ^0.40.0 | ^0.41.0 |
| @savvy-web/silk-effects | dependency | updated | 10.2.1 | 11.0.0 |
| effect | dependency | updated | ^4.0.7 | ~4.1.1 |

[#855][#855]

### Maintenance

- Adapted the server wiring to Effect 4.1: the stdio server is now built with `McpStdio.layer` registrations and a `McpServer` middleware that supplies each tool's runtime dependencies per request. The tool surface is unchanged. [#855][#855]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#855]: https://github.com/savvy-web/systems/pull/855

## 3.4.19

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.6 | ^4.0.7 |
| @effected/commands | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/engine | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/git | dependency | updated | ^0.26.0 | ^0.27.0 |
| @effected/mcp | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/templates | dependency | updated | ^0.14.1 | ^0.15.0 |
| @effected/workspaces | dependency | updated | ^0.39.1 | ^0.40.0 |
| @savvy-web/silk-effects | dependency | updated | 10.2.0 | 10.2.1 |
| effect | dependency | updated | ^4.0.6 | ^4.0.7 |

[#841][#841]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#841]: https://github.com/savvy-web/systems/pull/841

## 3.4.18

### Bug Fixes

- `biome_check` no longer blocks the server while Biome runs (it previously ran synchronously for up to 120 seconds per call). Concurrent `write` passes are serialized per server, while read-only checks still run concurrently. The result shape is unchanged.
- Worktree containment checks now use git's own tree identity. [#835][#835]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/engine | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/git | dependency | updated | ^0.25.1 | ^0.26.0 |
| @effected/mcp | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/workspaces | dependency | updated | ^0.39.0 | ^0.39.1 |
| @savvy-web/silk-effects | dependency | updated | 10.1.0 | 10.2.0 |

[#835][#835]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#835]: https://github.com/savvy-web/systems/pull/835

## 3.4.17

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.15.1 | ^0.16.0 |
| @effected/git | dependency | updated | ^0.25.0 | ^0.25.1 |
| @effected/workspaces | dependency | updated | ^0.38.1 | ^0.39.0 |
| @savvy-web/silk-effects | dependency | updated | 10.0.1 | 10.1.0 |

[#825][#825]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#825]: https://github.com/savvy-web/systems/pull/825

## 3.4.16

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.38.0 | ^0.38.1 |
| @savvy-web/silk-effects | dependency | updated | 10.0.0 | 10.0.1 |

[#821][#821]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#821]: https://github.com/savvy-web/systems/pull/821

## 3.4.15

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.15.0 | ^0.15.1 |
| @effected/git | dependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/templates | dependency | updated | ^0.14.0 | ^0.14.1 |
| @effected/workspaces | dependency | updated | ^0.36.1 | ^0.38.0 |
| @savvy-web/silk-effects | dependency | updated | 9.6.0 | 10.0.0 |

[#815][#815]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#815]: https://github.com/savvy-web/systems/pull/815

## 3.4.14

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.5 | ^4.0.6 |
| @effected/commands | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/engine | dependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/git | dependency | updated | ^0.23.0 | ^0.24.0 |
| @effected/mcp | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/templates | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/workspaces | dependency | updated | ^0.35.0 | ^0.36.1 |
| @savvy-web/silk-effects | dependency | updated | 9.5.5 | 9.6.0 |
| effect | dependency | updated | ^4.0.5 | ^4.0.6 |

[#809][#809]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#809]: https://github.com/savvy-web/systems/pull/809

## 3.4.13

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 9.5.4 | 9.5.5 |

## 3.4.12

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.4 | ^4.0.5 |
| @effected/commands | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/engine | dependency | updated | ^0.6.0 | ^0.7.0 |
| @effected/git | dependency | updated | ^0.22.0 | ^0.23.0 |
| @effected/mcp | dependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/templates | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/workspaces | dependency | updated | ^0.34.0 | ^0.35.0 |
| @savvy-web/silk-effects | dependency | updated | 9.5.3 | 9.5.4 |
| effect | dependency | updated | ^4.0.4 | ^4.0.5 |

[#797][#797]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#797]: https://github.com/savvy-web/systems/pull/797

## 3.4.11

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.3 | ^4.0.4 |
| @effected/commands | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/engine | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/git | dependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/mcp | dependency | updated | ^0.6.0 | ^0.7.0 |
| @effected/templates | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/workspaces | dependency | updated | ^0.33.0 | ^0.34.0 |
| @savvy-web/silk-effects | dependency | updated | 9.5.2 | 9.5.3 |
| effect | dependency | updated | ^4.0.3 | ^4.0.4 |

[#791][#791]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#791]: https://github.com/savvy-web/systems/pull/791

## 3.4.10

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 9.5.1 | 9.5.2 |

## 3.4.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.2 | ^4.0.3 |
| @effected/commands | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/engine | dependency | updated | ^0.4.0 | ^0.5.0 |
| @effected/git | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/mcp | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/templates | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/workspaces | dependency | updated | ^0.32.0 | ^0.33.0 |
| @savvy-web/silk-effects | dependency | updated | 9.5.0 | 9.5.1 |
| effect | dependency | updated | ^4.0.2 | ^4.0.3 |

[#783][#783]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#783]: https://github.com/savvy-web/systems/pull/783

## 3.4.8

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.1 | ^4.0.2 |
| @savvy-web/silk-effects | dependency | updated | 9.4.1 | 9.5.0 |
| effect | dependency | updated | ^4.0.1 | ^4.0.2 |

[#764][#764]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#764]: https://github.com/savvy-web/systems/pull/764

## 3.4.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.0 | ^4.0.1 |
| @effected/engine | dependency | updated | ^0.3.0 | ^0.4.0 |
| @effected/mcp | dependency | updated | ^0.4.0 | ^0.5.0 |
| @effected/workspaces | dependency | updated | ^0.31.0 | ^0.32.0 |
| @savvy-web/silk-effects | dependency | updated | 9.4.0 | 9.4.1 |
| effect | dependency | updated | ^4.0.0 | ^4.0.1 |

[#746][#746]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#746]: https://github.com/savvy-web/systems/pull/746

## 3.4.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.0.0-rc.118 | ^4.0.0 |
| @effected/commands | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/engine | dependency | updated | ^0.2.0 | ^0.3.0 |
| @effected/git | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/mcp | dependency | updated | ^0.3.0 | ^0.4.0 |
| @effected/templates | dependency | updated | ^0.9.1 | ^0.10.0 |
| @effected/workspaces | dependency | updated | ^0.30.3 | ^0.31.0 |
| @savvy-web/silk-effects | dependency | updated | 9.3.1 | 9.4.0 |
| effect | dependency | updated | 4.0.0-rc.118 | ^4.0.0 |

[#736][#736]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#736]: https://github.com/savvy-web/systems/pull/736

## 3.4.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.30.2 | ^0.30.3 |
| @savvy-web/silk-effects | dependency | updated | 9.3.0 | 9.3.1 |

[#732][#732]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#732]: https://github.com/savvy-web/systems/pull/732

## 3.4.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | dependency | updated | ^0.18.1 | ^0.19.0 |
| @effected/workspaces | dependency | updated | ^0.30.1 | ^0.30.2 |
| @savvy-web/silk-effects | dependency | updated | 9.2.2 | 9.3.0 |

[#727][#727]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#727]: https://github.com/savvy-web/systems/pull/727

## 3.4.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | dependency | updated | ^0.18.0 | ^0.18.1 |
| @effected/templates | dependency | updated | ^0.9.0 | ^0.9.1 |
| @effected/workspaces | dependency | updated | ^0.30.0 | ^0.30.1 |
| @savvy-web/silk-effects | dependency | updated | 9.2.1 | 9.2.2 |

[#718][#718]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#718]: https://github.com/savvy-web/systems/pull/718

## 3.4.2

### Bug Fixes

- Fixed a fresh-install crash on startup: `ERR_MODULE_NOT_FOUND` for `effect/process/ChildProcess` (or a sibling `effect` submodule) coming out of `@effect/platform-node`. The caret range `@effect/platform-node` carried on `@effect/platform-node-shared` could resolve a build of `-shared` that only ships modules present in a newer `effect` than the one actually installed alongside it. The suite now pins `effect` at `4.0.0-rc.118` throughout, matching the `@effect/platform-node-shared` build the `savvy-mcp` binary actually runs against, so `npx @savvy-web/mcp` starts cleanly on a fresh install.
- Strict-tool parameter validation errors (e.g. calling `repos_manage` with keys its chosen `action` doesn't take) now report through the Effect core all-errors path: `Invalid parameters for tool '<name>': Expected no excess property\n  at ["key"]`, one problem per offending key, followed by `Accepted params at the root: action, cwd.` This replaces the previous `Unrecognized parameter(s): ... Accepted params: ...` sentence. The change is a wording change only — invalid calls still fail the same way — but any client-side string matching on the old sentence should be updated. [#711][#711]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.0.0-rc.117 | 4.0.0-rc.118 |
| @effected/commands | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/engine | dependency | updated | ^0.1.0 | ^0.2.0 |
| @effected/git | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/mcp | dependency | updated | ^0.2.0 | ^0.3.0 |
| @effected/templates | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/workspaces | dependency | updated | ^0.28.0 | ^0.30.0 |
| @savvy-web/silk-effects | dependency | updated | 9.2.0 | 9.2.1 |
| effect | dependency | updated | 4.0.0-rc.117 | 4.0.0-rc.118 |

[#711][#711]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#711]: https://github.com/savvy-web/systems/pull/711

## 3.4.1

### Bug Fixes

- Fixed a duplicated error detail in tool failure messages: when an engine error's own message already folds in its cause (e.g. `CatalogAssemblyError` since `@effected/npm` 0.17.0), the cause's message is no longer appended a second time. [#703][#703]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.27.0 | ^0.28.0 |
| @savvy-web/silk-effects | dependency | updated | 9.1.4 | 9.2.0 |

[#703][#703]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#703]: https://github.com/savvy-web/systems/pull/703

## 3.4.0

### Features

- `repos_manage`'s parameters are now a strict `oneOf` keyed by `action`: passing a key the chosen action doesn't take, or omitting one it requires, is rejected as invalid parameters before the handler runs — an `isError` result naming the bad key on protocol `2025-11-25`/`2026-07-28`, and a JSON-RPC `-32602` on `2025-06-18`.
- All ten tools now serve an `outputSchema`.
- Removed the `InvalidArgument`/`invalidArgument` and `BiomeUnavailable` exports; a bad argument or a missing Biome binary is now reported as the kit's `ToolRefusal` (from `@effected/mcp`) instead. `McpToolError` is now `WorkspaceNotFound | EngineError | BiomeFailed | ToolRefusal`.

### Bug Fixes

- Crash guards now run through the kit's `McpGuard.run`, with stderr text in the kit's format.
- Fixed `ERR_MODULE_NOT_FOUND 'redis'` on Yarn 1 installs by importing `NodeRuntime`/`NodeServices` from `@effect/platform-node`'s subpaths instead of the package root.
- An engine failure now carries the detail its error keeps in `cause`, so `changeset_deps_detect`/`changeset_deps_regen` name the config dependency that is not installed instead of only "Failed to assemble catalogs from hooks". Their hint now points at a base-side config dependency missing from the pnpm store. [#701][#701]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/mcp | dependency | updated | ^0.1.1 | ^0.2.0 |
| @effected/workspaces | dependency | updated | ^0.26.0 | ^0.27.0 |
| @savvy-web/silk-effects | dependency | updated | 9.1.3 | 9.1.4 |

[#701][#701]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#701]: https://github.com/savvy-web/systems/pull/701

## 3.3.0

### Breaking Changes

- Tool results no longer carry a markdown transcript. A successful call returns the typed result in `structuredContent`, and `content[0].text` is that same object as JSON — the framework's own rendering. Claude Code forwards only `structuredContent` to the model, so the transcript reached no model there; a client that shows `content` (Cursor, Copilot, MCP Apps hosts) now sees JSON instead of markdown. The `SilkMarkdown` annotation is removed from the barrel, and a declared tool failure is answered on the wire without an error log line on stderr.

- The `Remediation` type, `composeRemediatedMessage`, and `truncateEchoed` are no longer exported from the package barrel — they are replaced by `@effected/engine`'s `Remediation` and `@effected/mcp`'s `ToolFailure`, which every error in `errors.ts` now builds on. Anything importing these directly from `@savvy-web/mcp` should switch to the equivalent kit exports. [#698][#698]

### Features

- Adopts the `@effected` front-end kit for the server's process and error handling.

#### Carrier-aware version

- `ServerLayer(cwd, options?)` and `main(options?)` take a `distribution` option. When `savvy-mcp` is launched through a carrier such as `@savvy-web/silk`, `serverInfo.version` reports it:

```ts
await main({ distribution: { name: "@savvy-web/silk", version: "4.2.8" } });
// serverInfo.version -> "3.2.4 via @savvy-web/silk 4.2.8"
```

- Launched directly, the version is unchanged.

#### Project directory resolution

- The project directory is now resolved with `@effected/engine`'s `LaunchContext.projectDir`: the first positional argument, then `SAVVY_MCP_PROJECT_DIR`, then `CLAUDE_PROJECT_DIR`, then the working directory — an empty value or an unsubstituted `${VAR}` placeholder is skipped rather than accepted as-is.

### Bug Fixes

- Serving now goes through `@effected/mcp`'s `McpStdio`: a non-JSON stdin line is answered with a JSON-RPC `-32700` parse error and the server keeps serving, and a launch failure is reported on stderr only, never onto the JSON-RPC wire.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/engine | dependency | added | — | 0.1.0 |
| @effected/mcp | dependency | added | — | 0.1.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#698]: https://github.com/savvy-web/systems/pull/698

## 3.2.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.25.0 | ^0.26.0 |
| @savvy-web/silk-effects | dependency | updated | 9.1.2 | 9.1.3 |
| @effected/templates | dependency | added | — | ^0.8.0 |

[#694][#694]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#694]: https://github.com/savvy-web/systems/pull/694

## 3.2.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.0.0-rc.116 | 4.0.0-rc.117 |
| @effected/commands | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/git | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/workspaces | dependency | updated | ^0.24.1 | ^0.25.0 |
| @savvy-web/silk-effects | dependency | updated | 9.1.1 | 9.1.2 |
| effect | dependency | updated | 4.0.0-rc.116 | 4.0.0-rc.117 |

[#689][#689]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#689]: https://github.com/savvy-web/systems/pull/689

## 3.2.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.24.0 | ^0.24.1 |
| @savvy-web/silk-effects | dependency | updated | 9.1.0 | 9.1.1 |

[#685][#685]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#685]: https://github.com/savvy-web/systems/pull/685

## 3.2.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.23.0 | ^0.24.0 |
| @savvy-web/silk-effects | dependency | updated | 9.0.2 | 9.1.0 |

[#681][#681]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#681]: https://github.com/savvy-web/systems/pull/681

## 3.2.0

### Features

#### MCP protocol 2026-07-28

- `savvy-mcp` now offers the stateless `2026-07-28` protocol revision (SEP-2575) alongside the stateful `2025-11-25` and `2025-06-18` revisions it already served. A client that discovers the server with `server/discover` gets every tool with no `initialize` handshake and no session; a client that still opens with `initialize` negotiates one of the stateful revisions exactly as before. Claude Code 2.1.278 negotiates a stateful revision by default and opens with `server/discover` on `2026-07-28` when launched with `MCP_PROTOCOL_NEGOTIATION=auto`; both paths were exercised against a real client.

#### Server instructions

- The server registers agent-facing `instructions` — what it is for, which tool to reach for first, and the traps around `biome_check`, `changeset_deps_regen` and `repos_manage restore` — surfaced in both the `initialize` result and the `server/discover` result. `SERVER_INSTRUCTIONS` is exported from the package so a host can assert on it. The one-line `description` stays the human summary.

### Refactoring

- The tool registration is rebased on `effect@4.0.0-rc.116`'s `McpServer.registerToolkit`: failures are classified by `Toolkit.FailureOrigin` (parameter validation, declared handler failure, internal), and per-request services come from the new `McpRequestContext`. The wire envelope is unchanged — markdown in `content[0].text`, the typed result in `structuredContent`, a declared failure as `isError` text with no `structuredContent`.

### Tests

- The in-process suite now covers `server/discover`, `tools/list` with no handshake, and a per-revision envelope matrix (success, declared failure, invalid params) across all three revisions. [#672][#672]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.0.0-rc.115 | 4.0.0-rc.116 |
| @effected/commands | dependency | updated | ^0.7.2 | ^0.8.0 |
| @effected/git | dependency | updated | ^0.15.2 | ^0.16.0 |
| @effected/workspaces | dependency | updated | ^0.22.1 | ^0.23.0 |
| @savvy-web/silk-effects | dependency | updated | 9.0.1 | 9.0.2 |
| effect | dependency | updated | 4.0.0-rc.115 | 4.0.0-rc.116 |

[#672][#672]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#672]: https://github.com/savvy-web/systems/pull/672

## 3.1.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.7.1 | ^0.7.2 |
| @effected/git | dependency | updated | ^0.15.1 | ^0.15.2 |
| @effected/workspaces | dependency | updated | ^0.22.0 | ^0.22.1 |
| @savvy-web/silk-effects | dependency | updated | 9.0.0 | 9.0.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 3.1.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 8.2.1 | 9.0.0 |

## 3.1.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 8.2.0 | 8.2.1 |

### Maintenance

- Republished with no source change; the suite is now uniformly ESM-only. [#664][#664]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#664]: https://github.com/savvy-web/systems/pull/664

## 3.1.0

### Bug Fixes

- Force releasing all packages to fix pnpm v12 flakiness.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 8.1.0 | 8.2.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 3.0.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 8.0.5 | 8.1.0 |

## 3.0.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 8.0.4 | 8.0.5 |

## 3.0.4

### Bug Fixes

- Force bumping all public packages due to npm flakiness in releasing tooling. [#651][#651]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 8.0.3 | 8.0.4 |

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#651]: https://github.com/savvy-web/systems/pull/651

## 3.0.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.7.0 | ^0.7.1 |
| @savvy-web/silk-effects | dependency | updated | 8.0.2 | 8.0.3 |

[#649][#649]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#649]: https://github.com/savvy-web/systems/pull/649

## 3.0.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.21.1 | ^0.22.0 |
| @savvy-web/silk-effects | dependency | updated | 8.0.1 | 8.0.2 |

[#647][#647]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#647]: https://github.com/savvy-web/systems/pull/647

## 3.0.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | dependency | updated | ^0.15.0 | ^0.15.1 |
| @effected/workspaces | dependency | updated | ^0.21.0 | ^0.21.1 |
| @savvy-web/silk-effects | dependency | updated | 8.0.0 | 8.0.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 3.0.0

### Breaking Changes

#### Rebuilt on the Effect-native `McpServer`

- The `savvy-mcp` server is now an `effect/unstable/ai` `McpServer` served over stdio as a single Layer. `@modelcontextprotocol/sdk` and `zod` are gone from the dependency graph, and the `inspect` script and `@modelcontextprotocol/inspector` dev dependency are removed.

- The public barrel changed shape:

- **Removed:** `startMcpServer`, the `McpContext` type

- **Added:** `SilkToolkit` and the `SilkTools` type (the ten tools as an `effect/unstable/ai` `Toolkit`), `ToolsLayer(cwd)` (the tool handlers), `ServerLayer(cwd)` (the complete server over stdio, requiring `PlatformServices`), `SilkMarkdown`, and the typed failure surface — `McpToolError`, `WorkspaceNotFound`, `InvalidArgument`, `EngineError`, `BiomeUnavailable`, `BiomeFailed`, `Remediation`, `composeRemediatedMessage`, `truncateEchoed`

- **Kept:** `makeSilkRuntimeLayer`, the `McpServices` type, `CURRENT_MCP_VERSION`

```ts
import { ServerLayer } from "@savvy-web/mcp";
import { Layer } from "effect";
import { NodeServices } from "@effect/platform-node";

const server = ServerLayer("/path/to/project").pipe(Layer.provide(NodeServices.layer));
```

#### Process entry moves to `@savvy-web/mcp/main`

- The process-owning bootstrap — crash guards, project-root resolution, and `Layer.launch` of the server — is exported as `main(): Promise<void>` from the new `./main` subpath; the barrel stays importable without side effects. The `savvy-mcp` bin is unchanged for end users and is now also shipped by `@savvy-web/silk` as a shim over this entry. The `./package.json` subpath is now exported.

### Features

- Every tool carries MCP annotations (title, read-only, destructive, idempotent, open-world), so a client can tell the inspection tools from the mutating `changeset_deps_regen`, `repos_manage` and `biome_check` write mode before calling them
- Tool failures are typed and self-contained: each carries a remediation so a client gets an actionable message without consulting the server log
- Project root resolves from argv, then `SAVVY_MCP_PROJECT_DIR`, then `CLAUDE_PROJECT_DIR`, then the cwd

### Bug Fixes

- Log output goes to stderr, never onto the JSON-RPC stdout wire
- A clean stdin close (the host disconnecting) exits `0` instead of `130` [#638][#638]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @modelcontextprotocol/sdk | dependency | removed | ^1.30.0 | — |
| zod | dependency | removed | ^4.5.4 | — |
| @savvy-web/silk-effects | dependency | updated | 7.5.3 | 8.0.0 |

[#638][#638]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#638]: https://github.com/savvy-web/systems/pull/638

## 2.7.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.0.0-rc.112 | 4.0.0-rc.115 |
| @effected/commands | dependency | updated | ^0.6.1 | ^0.7.0 |
| @effected/git | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/workspaces | dependency | updated | ^0.20.3 | ^0.21.0 |
| @savvy-web/silk-effects | dependency | updated | 7.5.2 | 7.5.3 |
| effect | dependency | updated | 4.0.0-rc.112 | 4.0.0-rc.115 |

[#634][#634]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#634]: https://github.com/savvy-web/systems/pull/634

## 2.7.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 7.5.1 | 7.5.2 |

## 2.7.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | dependency | updated | ^0.12.0 | ^0.14.0 |
| @effected/workspaces | dependency | updated | ^0.20.1 | ^0.20.3 |
| @savvy-web/silk-effects | dependency | updated | 7.5.1 | 7.5.1 |

[#627][#627]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#627]: https://github.com/savvy-web/systems/pull/627

## 2.7.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.6.0 | ^0.6.1 |
| @effected/git | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/workspaces | dependency | updated | ^0.20.0 | ^0.20.1 |
| @savvy-web/silk-effects | dependency | updated | 7.5.0 | 7.5.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 2.7.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.0.0-rc.109 | 4.0.0-rc.112 |
| @effected/commands | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/git | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/workspaces | dependency | updated | ^0.19.0 | ^0.20.0 |
| @savvy-web/silk-effects | dependency | updated | 7.4.0 | 7.5.0 |
| effect | dependency | updated | 4.0.0-rc.109 | 4.0.0-rc.112 |

[#612][#612]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#612]: https://github.com/savvy-web/systems/pull/612

## 2.7.0

### Features

- `workspace_info`'s `WorkspaceSummary.version` and the `changeset_inspect` package listing now treat a version-less workspace member as a normal result instead of an error, following `@effected/workspaces` 0.19.0's retirement of the `missingVersion` discovery failure.

- `WorkspaceSummary.version` is now optional; the `workspace_info` markdown table renders an em dash (`—`) for a package with no version

- `changeset_inspect`'s markdown omits the `(version)` parenthetical after a package name when it has none [#605][#605]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.18.3 | ^0.19.0 |
| @savvy-web/silk-effects | dependency | updated | 7.3.2 | 7.4.0 |

[#605][#605]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#605]: https://github.com/savvy-web/systems/pull/605

## 2.6.10

### Documentation

- Corrects the `repos_inspect` tool description: the `drift` mode reconciles five authorities (manifest, `.gitmodules`, worktree, `git submodule status`, local git config), not four

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 7.3.1 | 7.3.2 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 2.6.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 7.3.0 | 7.3.1 |

## 2.6.8

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 7.2.0 | 7.3.0 |

## 2.6.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| zod | dependency | updated | ^4.4.3 | ^4.5.4 |

[#585][#585]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#585]: https://github.com/savvy-web/systems/pull/585

## 2.6.6

### Bug Fixes

- Validate `changeset_deps_detect` dependency rows with `Changesets.RegenDiffRowSchema` so valid unresolved raw specifiers from `DepsRegen.plan()` (`*`, `^1.2`, etc.) are accepted. [#581][#581]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 7.1.4 | 7.2.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#581]: https://github.com/savvy-web/systems/pull/581

## 2.6.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 7.1.3 | 7.1.4 |

## 2.6.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.18.2 | ^0.18.3 |
| @savvy-web/silk-effects | dependency | updated | 7.1.2 | 7.1.3 |

[#565][#565]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#565]: https://github.com/savvy-web/systems/pull/565

## 2.6.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.18.1 | ^0.18.2 |
| @savvy-web/silk-effects | dependency | updated | 7.1.2 | 7.1.2 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 2.6.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 7.1.1 | 7.1.2 |

## 2.6.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/workspaces | dependency | updated | ^0.18.0 | ^0.18.1 |
| @savvy-web/silk-effects | dependency | updated | 7.1.0 | 7.1.1 |

[#550][#550]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#550]: https://github.com/savvy-web/systems/pull/550

## 2.6.0

### Features

- `changeset_deps_regen` and `changeset_deps_detect` results now include a `coexisting` list of prose-only changesets that reference an in-scope package but weren't touched by the dependency regeneration pass
- `changeset_inspect` (branch and classify modes) now surfaces a machine-readable hint on files it can't attribute to a package, so callers can tell an unmapped path apart from one that used to map to a deleted `versionFiles`/`additionalScopes` entry or a known template mirror
- Server-side dependency diffs now resolve config-dependency-injected catalogs (e.g. `catalog:effected`) to their declared ranges instead of concrete lockfile versions, and file attribution now works correctly when the server is run from a git worktree rather than the primary checkout [#547][#547]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 7.0.1 | 7.1.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.17.2 | ^0.18.0 | [#547][#547] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#547]: https://github.com/savvy-web/systems/pull/547

## 2.5.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 7.0.0 | 7.0.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.17.1 | ^0.17.2 | [#542][#542] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#542]: https://github.com/savvy-web/systems/pull/542

## 2.5.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 6.0.5 | 7.0.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.17.0 | ^0.17.1 | [#537][#537] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#537]: https://github.com/savvy-web/systems/pull/537

## 2.5.0

### Features

- `biome_check` now accepts a `cwd` inside a git worktree of the same repository, and contains the run to that worktree. Previously any worktree path was rejected as escaping the workspace root, and agents had to fall back to repo scripts — worse, a root-bound run silently operated on the main checkout, which during parallel work is another agent's tree.

  A `cwd` outside the workspace root is accepted only when it shares a git common directory with it; anything else is still rejected, and path containment then follows the worktree rather than the server's start directory. [#534][#534]

### Bug Fixes

- `biome_check` reported every diagnostic one level more severe than the project's own `biome check` does. A project **warning** came back as `severity: "error"` counted in `errors`, with `warnings: 0` and no `originalSeverity` — indistinguishable at the call site from a real error, and the opposite of what the tool documents. A green repository read as red.

  The cause was the reporter severity table. Biome's GitLab reporter encodes its own severity as `Hint => info`, `Information => minor`, `Warning => major`, `Error => critical`, `Fatal => blocker`; the tool read `minor` as a warning and `major` and above as errors, shifting every level by one. The mapping is now the exact inverse of Biome's, so severities match the project config as documented and `strict` remains the only thing that promotes a warning.
  - A Biome warning is now reported as `warning`, not `error`
  - A Biome information diagnostic is now reported as `info`, not `warning`
  - `summary.errors` and `summary.warnings` now agree with `biome check`

### Minor Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#534]: https://github.com/savvy-web/systems/pull/534

## 2.4.10

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 6.0.4 | 6.0.5 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.16.0 | ^0.17.0 | [#532][#532] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#532]: https://github.com/savvy-web/systems/pull/532

## 2.4.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 6.0.3 | 6.0.4 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.15.1 | ^0.16.0 | Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

## 2.4.8

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 6.0.2 | 6.0.3 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.15.0 | ^0.15.1 | [#525][#525] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#525]: https://github.com/savvy-web/systems/pull/525

## 2.4.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 6.0.1 | 6.0.2 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.14.2 | ^0.15.0 | [#522][#522] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#522]: https://github.com/savvy-web/systems/pull/522

## 2.4.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 6.0.0 | 6.0.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.14.1 | ^0.14.2 | [#513][#513] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#513]: https://github.com/savvy-web/systems/pull/513

## 2.4.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.9.3 | 6.0.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.14.0 | ^0.14.1 | [#511][#511] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#511]: https://github.com/savvy-web/systems/pull/511

## 2.4.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.9.2 | 5.9.3 |

## 2.4.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.9.1 | 5.9.2 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effect/platform-node | dependency | updated | 4.0.0-beta.107 | 4.0.0-rc.109 |  |
  | @effected/commands | dependency | updated | ^0.4.0 | ^0.5.0 |  |
  | @effected/git | dependency | updated | ^0.8.0 | ^0.9.0 |  |
  | @effected/workspaces | dependency | updated | ^0.13.1 | ^0.14.0 |  |
  | effect | dependency | updated | 4.0.0-beta.107 | 4.0.0-rc.109 | [#502][#502] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#502]: https://github.com/savvy-web/systems/pull/502

## 2.4.2

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @modelcontextprotocol/sdk | dependency | updated | ^1.29.0 | ^1.30.0 | [#500][#500] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#500]: https://github.com/savvy-web/systems/pull/500

## 2.4.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.9.0 | 5.9.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.13.0 | ^0.13.1 | [#498][#498] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#498]: https://github.com/savvy-web/systems/pull/498

## 2.4.0

### Features

- ### repos_manage action deregister
  `repos_manage` gains `action: "deregister"`, clearing a stale `submodule.<section>` registration from the superproject's local git config — the phantom entry `repos_inspect` drift reports as an orphan `localRegistrationDivergence`. It takes `section` (the registration name exactly as the drift report states it), refuses a section still backing a live manifest entry, and its markdown lists the config keys the removed section carried and says outright that nothing is staged, since local config is unversioned. [#494][#494]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.8.1 | 5.9.0 |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#494]: https://github.com/savvy-web/systems/pull/494

## 2.3.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.8.0 | 5.8.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/git | dependency | updated | ^0.7.0 | ^0.8.0 |  |
  | @effected/workspaces | dependency | updated | ^0.12.0 | ^0.13.0 | [#490][#490] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#490]: https://github.com/savvy-web/systems/pull/490

## 2.3.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.7.2 | 5.8.0 |

## 2.3.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.7.1 | 5.7.2 |

## 2.3.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.7.0 | 5.7.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.11.2 | ^0.12.0 | [#475][#475] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#475]: https://github.com/savvy-web/systems/pull/475

## 2.3.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.6.0 | 5.7.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.11.1 | ^0.11.2 | [#467][#467] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#467]: https://github.com/savvy-web/systems/pull/467

## 2.3.0

### Features

- `repos_manage` action `add` accepts an `orientation` argument, so the block a preceding `remove` reported can be handed straight back and a re-vendor is lossless in one call.

  `action: "remove"` echoes the removed entry's orientation block verbatim as JSON, because `add` does not resurrect it and a re-vendor otherwise loses it silently.

  `action: "sync"` renders a `Boundary marked` section, and `action: "restore"` renders a `Still dirty` section when it is non-empty. The latter is deliberately omitted when empty: a standing empty heading on every clean restore trains a reader to skip past the one section that matters. [#464][#464]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.5.2 | 5.6.0 |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#464]: https://github.com/savvy-web/systems/pull/464

## 2.2.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.5.1 | 5.5.2 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.11.0 | ^0.11.1 | [#453][#453] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#453]: https://github.com/savvy-web/systems/pull/453

## 2.2.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.5.0 | 5.5.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effect/platform-node | dependency | updated | 4.0.0-beta.101 | 4.0.0-beta.107 |  |
  | @effected/commands | dependency | updated | ^0.3.1 | ^0.4.0 |  |
  | @effected/git | dependency | updated | ^0.6.0 | ^0.7.0 |  |
  | @effected/workspaces | dependency | updated | ^0.10.2 | ^0.11.0 |  |
  | effect | dependency | updated | 4.0.0-beta.101 | 4.0.0-beta.107 | [#449][#449] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#449]: https://github.com/savvy-web/systems/pull/449

## 2.2.0

### Features

- `repos_inspect` gains two new modes: `drift` runs the four-authority reconciliation (manifest, `.gitmodules`, worktree, `git submodule status`) and returns every disagreement found; `gitmodules` returns the decoded `.gitmodules` sections directly (or a parse error).

  `repos_manage` gains three new actions matching `ReposManager`'s new lifecycle operations: `remove` (unvendor a repo), `rename` (rename a vendored repo's worktree, git config, and manifest key), and `restore` (hard-reset dirty vendored repos back to their pinned commit). [#436][#436]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.4.0 | 5.5.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.10.0 | ^0.10.2 |  |
  | @savvy-web/silk-effects | dependency | updated | 5.3.1 | 5.4.0 |  |
  | @effected/git | dependency | added | — | ^0.6.0 | [#436][#436] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#436]: https://github.com/savvy-web/systems/pull/436

## 2.1.0

### Features

- Both `savvy repos` (cli) and `repos_manage` (mcp) now provide `Repos.ReposLockdown.layer` alongside `Repos.ReposConfigStore.layer` when assembling `Repos.ReposManager.layer`, matching the vendored-repos read-only permissions enforcement added to `@savvy-web/silk-effects`. The exported `reposCommand` (cli) and `reposManage` (mcp) error unions each widen to include `Repos.ReposLockdownError`, surfaced if a lock/unlock chmod fails around a `sync`/`add`/`pin` operation. [#429][#429]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.3.1 | 5.4.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/commands | dependency | updated | ^0.2.1 | ^0.3.1 |  |
  | @effected/workspaces | dependency | updated | ^0.9.5 | ^0.10.0 | [#429][#429] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#429]: https://github.com/savvy-web/systems/pull/429

## 2.0.19

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.3.0 | 5.3.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.9.4 | ^0.9.5 | [#427][#427] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#427]: https://github.com/savvy-web/systems/pull/427

## 2.0.18

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.2.1 | 5.3.0 |

## 2.0.17

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.2.0 | 5.2.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/commands | dependency | updated | ^0.2.0 | ^0.2.1 |  |
  | @effected/workspaces | dependency | updated | ^0.9.3 | ^0.9.4 | [#416][#416] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#416]: https://github.com/savvy-web/systems/pull/416

## 2.0.16

### Refactoring

- Internal layer composition in the MCP server's runtime updated to consume `@savvy-web/silk-effects`'s renamed service statics (`ChangesetConfig.layer`, `ChangesetConfigReader.layer`, `SilkPublishability.layerAdaptive`, `SilkWorkspaceAnalyzer.layer`, `Changesets.BranchAnalyzer.layer`, `Changesets.ReleasePlanner.layer`, `Changesets.ConfigInspector.layer`, `Changesets.DepsRegen.layer`, `Repos.ReposManager.layer`, `Repos.ReposConfigStore.layer`, `Turbo.TurboInspector.layer`) in place of the removed `XLive` exports. No change to the server's tool surface or behavior. [#408][#408]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.1.3 | 5.2.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.9.1 | ^0.9.3 | [#400][#400] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#400]: https://github.com/savvy-web/systems/pull/400

[#408]: https://github.com/savvy-web/systems/pull/408

## 2.0.15

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.1.2 | 5.1.3 |

## 2.0.14

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.1.1 | 5.1.2 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/commands | dependency | updated | ^0.1.0 | ^0.2.0 |  |
  | @effected/workspaces | dependency | updated | ^0.9.0 | ^0.9.1 | [#396][#396] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#396]: https://github.com/savvy-web/systems/pull/396

## 2.0.13

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.1.0 | 5.1.1 |

## 2.0.12

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.0.1 | 5.1.0 |

## 2.0.11

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 5.0.0 | 5.0.1 |

## 2.0.10

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.2.6 | 5.0.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.8.0 | ^0.9.0 |  |
  | @effected/commands | dependency | added | — | ^0.1.0 | [#382][#382] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#382]: https://github.com/savvy-web/systems/pull/382

## 2.0.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.2.5 | 4.2.6 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.7.0 | ^0.8.0 | [#375][#375] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#375]: https://github.com/savvy-web/systems/pull/375

## 2.0.8

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.2.4 | 4.2.5 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.6.2 | ^0.7.0 | [#369][#369] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#369]: https://github.com/savvy-web/systems/pull/369

## 2.0.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.2.3 | 4.2.4 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effect/platform-node | dependency | updated | 4.0.0-beta.99 | 4.0.0-beta.101 |  |
  | @effected/workspaces | dependency | updated | ^0.6.1 | ^0.6.2 |  |
  | effect | dependency | updated | 4.0.0-beta.99 | 4.0.0-beta.101 | [#364][#364] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#364]: https://github.com/savvy-web/systems/pull/364

## 2.0.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.2.2 | 4.2.3 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.6.0 | ^0.6.1 | [#351][#351] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#351]: https://github.com/savvy-web/systems/pull/351

## 2.0.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.2.1 | 4.2.2 |

## 2.0.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.2.0 | 4.2.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.5.2 | ^0.6.0 | [#342][#342] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#342]: https://github.com/savvy-web/systems/pull/342

## 2.0.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.1.0 | 4.2.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.4.1 | ^0.5.2 | [#336][#336] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#336]: https://github.com/savvy-web/systems/pull/336

## 2.0.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.0.1 | 4.1.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effect/platform-node | dependency | updated | 4.0.0-beta.98 | 4.0.0-beta.99 |  |
  | @effected/workspaces | dependency | updated | ^0.4.0 | ^0.4.1 |  |
  | effect | dependency | updated | 4.0.0-beta.98 | 4.0.0-beta.99 | [#326][#326] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#326]: https://github.com/savvy-web/systems/pull/326

## 2.0.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 4.0.0 | 4.0.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.3.0 | ^0.3.1 | Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

## 2.0.0

### Breaking Changes

- The server targets `effect@4`; the runtime layer stack and the `Schema`-to-JSON-Schema-to-zod bridge are rebuilt on `Schema.toJsonSchemaDocument`.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.3.1 | 4.0.0 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effect/cluster | dependency | removed | ^0.59.0 | — |  |
  | @effect/experimental | dependency | removed | ^0.60.0 | — |  |
  | @effect/platform | dependency | removed | ^0.96.2 | — |  |
  | @effect/rpc | dependency | removed | ^0.75.1 | — |  |
  | @effect/sql | dependency | removed | ^0.51.1 | — |  |
  | @effect/workflow | dependency | removed | ^0.18.2 | — |  |
  | workspaces-effect | dependency | removed | ^2.1.0 | — |  |
  | @effect/platform-node | dependency | updated | ^0.107.0 | catalog:effect |  |
  | effect | dependency | updated | ^3.21.4 | catalog:effect |  |
  | @effected/workspaces | dependency | added | — | ^0.3.0 | [#312][#312] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Other

- Tool result contracts track the v4 `Schema` shapes; the ten-tool surface and the `@modelcontextprotocol/sdk` transport are unchanged. [#312][#312]

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#312]: https://github.com/savvy-web/systems/pull/312

## 1.8.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.3.0 | 3.3.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | workspaces-effect | dependency | updated | ^2.0.3 | ^2.1.0 | [#304][#304] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#304]: https://github.com/savvy-web/systems/pull/304

## 1.8.0

### Features

- ### `repos_inspect` and `repos_manage` tools
  Adds two tools for the vendored `.repos/` reference-repo pattern, bringing the server to ten tools (three mutating):
  - `repos_inspect` (read-only) — `mode: "status"` returns a drift report (presence, dirtiness, stale notes per repo); `mode: "config"` returns the full parsed manifest, including purposes, orientation, and notes.
  - `repos_manage` (mutating) — `action: "sync" | "pin" | "add" | "note"` against the vendored submodules, using a flat wire schema (no `oneOf`) that decodes into a per-action request internally, naming the first missing required field on failure. The `pin` result surfaces `commitMessage` and `staleNoteIds` as an explicit review-and-commit cue.

  Both tools render vendored-repo content (names, refs, purposes, note text) as escaped inline code spans in their markdown transcript, since that content originates from an external, untrusted source. [#292][#292]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.2.5 | 3.3.0 |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#292]: https://github.com/savvy-web/systems/pull/292

## 1.7.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.2.4 | 3.2.5 |

## 1.7.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.2.3 | 3.2.4 |

## 1.7.4

### Bug Fixes

- The `changeset_inspect` tool now refreshes the shared `ConfigInspector` (and its workspace discovery) at the start of every call, so edits to `.changeset/config.json` or the workspace made during a long-running session are visible immediately across `branch`, `config`, and `classify` modes — instead of serving state cached from the first call. Completes the staleness fix started in #262 for the dependency tools (#229). [#267][#267]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.2.2 | 3.2.3 |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#267]: https://github.com/savvy-web/systems/pull/267

## 1.7.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.2.1 | 3.2.2 |

## 1.7.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.2.0 | 3.2.1 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | workspaces-effect | dependency | updated | ^2.0.2 | ^2.0.3 | Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

## 1.7.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.1.0 | 3.2.0 |

## 1.7.0

### Features

- Added an optional `strict` input to `biome_check`. When `strict: true`, warnings are surfaced as errors in-process; each upgraded diagnostic is marked with `originalSeverity: "warning"`, and `summary.upgradedWarnings` reports how many were upgraded
- Guidance text is now severity-aware — a warnings-only run (no `strict`) returns non-blocking guidance instead of the previous fix-it-now wording [#240][#240]

* The `changeset_deps_detect` and `changeset_deps_regen` tools each gain two new optional inputs, mirroring `@savvy-web/silk-effects`'s `DepsRegen` service:
  - `packages` — an array of workspace package names to restrict the run to, unioned with the existing `package` input.
  - `exclude` — an array of workspace package names to drop from scope entirely; nothing is written for them and their existing changesets are left untouched. Wins over `package` and `packages`. [#241][#241]

### Bug Fixes

- `biome_check` no longer silently upgrades project warn-level diagnostics to errors by default — severities now match the project's Biome config, the same as running `biome check` / `pnpm run lint` directly

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.0.3 | 3.1.0 |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#240]: https://github.com/savvy-web/systems/pull/240

[#241]: https://github.com/savvy-web/systems/pull/241

## 1.6.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.0.2 | 3.0.3 |

## 1.6.6

### Bug Fixes

- Declared `@effect/experimental` and `@effect/workflow` as regular dependencies, completing the Effect peer-dependency closure. Both were required peers of the already-declared `@effect/sql` and `@effect/cluster`, so pnpm auto-installed them at the consumer's importer level, where a consumer depending on a different major of `effect` could bind them against an incompatible `effect` instance (#228) [#232][#232]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.0.1 | 3.0.2 |

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | workspaces-effect | dependency | updated | ^2.0.1 | ^2.0.2 | [#232][#232] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#232]: https://github.com/savvy-web/systems/pull/232

## 1.6.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 3.0.0 | 3.0.1 |

## 1.6.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 2.1.0 | 3.0.0 |

## 1.6.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 2.0.2 | 2.1.0 |

## 1.6.2

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 2.0.1 | 2.0.2 |

## 1.6.1

### Bug Fixes

- [`03356b7`](https://github.com/savvy-web/systems/commit/03356b70bb3fa2a89aa0b931d58377ae4f0f0d77) Upgrade transient semver-effect library to correct side effect issues in bundles.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 2.0.0 | 2.0.1 |

- [`03356b7`](https://github.com/savvy-web/systems/commit/03356b70bb3fa2a89aa0b931d58377ae4f0f0d77) \| Dependency \| Type \| Action \| From \| To \|
  \| ----------------- \| ---------- \| ------- \| ------ \| ------ \|
  \| workspaces-effect \| dependency \| updated \| ^2.0.0 \| ^2.0.1 \|

## 1.6.0

### Features

- [`63b3987`](https://github.com/savvy-web/systems/commit/63b39876114f20621540e8b0131b79bcac0a2428) `changeset_deps_regen`/`changeset_deps_detect` now report catalog-aware dependency rows: a stable `catalog:` specifier whose resolved version changed shows the concrete `from`/`to` versions, and a package that only adopted a `catalog:` specifier without a version change no longer produces a row.
- Dependency-changeset gating now follows the `publishable OR privatePackages.version` (minus ignored) rule, matching the rest of the changeset tooling.

### Refactoring

- [`63b3987`](https://github.com/savvy-web/systems/commit/63b39876114f20621540e8b0131b79bcac0a2428) Both tools' declared error unions widen to include `ChangesetIOError` and `PointInTimeReadError`, reflecting the underlying `DepsRegen` service's new failure modes. Internal layer composition moved from `WorkspaceSnapshotReaderLive` to `workspaces-effect`'s `PointInTimeWorkspaceLive`.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.6.0 | 2.0.0 |

- [`63b3987`](https://github.com/savvy-web/systems/commit/63b39876114f20621540e8b0131b79bcac0a2428) \| Dependency \| Type \| Action \| From \| To \|
  \| ----------------- \| ---------- \| ------- \| ------ \| ------ \|
  \| workspaces-effect \| dependency \| updated \| ^1.2.0 \| ^2.0.0 \|

## 1.5.0

### Features

- [`efca0aa`](https://github.com/savvy-web/systems/commit/efca0aa73461e5d769ee1521f99316e64312faa4) Added two tools backed by `Changesets.DepsRegen`, bringing the server to eight tools: `changeset_deps_detect` (read-only — the cumulative dependency diff with `catalog:`/`workspace:` specifiers resolved to concrete versions) and `changeset_deps_regen` (regenerates pure-dependency changesets; the second mutating tool after `biome_check`, and a no-op preview under `dryRun`).

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.5.2 | 1.6.0 |

## 1.4.0

### Features

- [`c7e38d4`](https://github.com/savvy-web/systems/commit/c7e38d46b844e26ffc4e6ebb55d949f9a91d5d86) Remove the resource subsystem from savvy-mcp: the silk:// corpus, the manifest, the silk_docs_search tool, and the api-doc render pipeline. The server is now tools-only; api documentation moves to a dedicated website built from the api-models.

## 1.3.5

### Maintenance

- [`8941f4c`](https://github.com/savvy-web/systems/commit/8941f4c8c54f2020d00689269fb16ea05ea94fcb) Coordinated re-release alongside the `@savvy-web/pnpm-plugin-silk` monorepo migration so these packages pick up the refreshed `catalog:silkPeers` peer-dependency ranges. Also adds `LICENSE` files and applies minor manifest and `tsconfig.json` corrections across the three packages in the fixed release group, including moving `@savvy-web/silk-effects` to `devDependencies` in `@savvy-web/silk` (it is build-time only). No runtime behavior changes.

  | Dependency | Type | Action | From | To |
  | --- | --- | --- | --- | --- |
  | @savvy-web/silk-effects | dependency | updated | 1.5.1 | 1.5.2 |

## 1.3.4

### Bug Fixes

- [`055e4bc`](https://github.com/savvy-web/systems/commit/055e4bc60546e5f1147ff99f07cedc88d2be2613) The generated `silk://packages/<pkg>/api/**` reference docs and inflated manifest are now shipped in the published package. Previously they were gitignored and never committed, so every `silk://packages/<pkg>/api/...` read failed with `ENOENT` on a clean release machine and `silk_docs_search` could not surface any API symbol.
- Each documented package now serves an API index page at the bare `silk://packages/<pkg>/api` URI, listing every documented symbol with a link to its page.
- A missing `silk://` resource now returns a clean not-found error referencing the requested URI instead of a raw `ENOENT` that leaked the server's absolute install path.
- `silk_docs_search` now returns an empty result set for a real query that matches nothing, instead of a fallback package listing with `confidence: 0` and `matchedOn: []` that read like real hits. A keyword-free browse (only stop-words) still returns the low-confidence priority listing.
- The bundled documentation corpus no longer describes the defunct `@savvy-web/rslib-builder`; the builder overview, "choosing a builder," and API-model-pipeline docs now cover `@savvy-web/bundler` (the `defineBuild`/`runBuild` front door).

  | Dependency | Type | Action | From | To |
  | --- | --- | --- | --- | --- |
  | @savvy-web/silk-effects | dependency | updated | 1.5.0 | 1.5.1 |

## 1.3.3

## 1.3.2

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.5.0 | 1.5.0 |

## 1.3.1

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.5.0 | 1.5.0 |

## 1.3.0

### Features

- [`a0a96ee`](https://github.com/savvy-web/systems/commit/a0a96ee748297ead67590d8ccbc3eaba4f8f0802) The MCP corpus now includes API documentation for `@savvy-web/bundler`, `@savvy-web/tsdown-plugins`, and `@savvy-web/rspress-builder`. These three packages are generated into the corpus on prod build alongside silk-effects, templates, and the GitHub Action packages. The `silk_docs_search` tool can now answer questions about the bundler API (`defineBuild`, `runBuild`, `RunOptions`), tsdown-plugins exports (`runMetaPass`, `writeIssuesArtifact`, and all plugin functions), and rspress-builder options.

  | Dependency | Type | Action | From | To |
  | --- | --- | --- | --- | --- |
  | @savvy-web/silk-effects | dependency | updated | 1.4.0 | 1.5.0 |

### Dependencies

- | [`a0a96ee`](https://github.com/savvy-web/systems/commit/a0a96ee748297ead67590d8ccbc3eaba4f8f0802) | Dependency | Type | Action | From | To |
  | :-- | :-- | :-- | :-- | :-- | --- |
  | @effect/platform | dependency | updated | ^0.96.1 | ^0.96.2 |  |
  | effect | dependency | updated | ^3.21.3 | ^3.21.4 |  |
  | @typescript/native-preview | devDependency | updated | ^7.0.0-dev.20260612.1 | ^7.0.0-dev.20260621.1 |  |
  | @types/node | devDependency | updated | ^25.9.0 | ^26.0.0 |  |

## 1.2.0

### Features

- [`ec206d3`](https://github.com/savvy-web/systems/commit/ec206d3cb8b0c1687b6e89f0b2a49c866a53fb7f) Adds a changeset_preview tool that previews the next release using the real
  changeset engine, and refactors savvy changeset version onto the native
  ReleasePlanner apply so it no longer shells out to an installed changeset
  binary. The silk plugin changeset-preview skill renders from the new tool.

This bumps the cli and silk packages in lockstep through the fixed changeset
group. Note a behavior change to savvy changeset version: the dry-run flag is
now a true no-write report of the planned release, where it previously delegated
to the changeset binary.

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.3.1 | 1.4.0 |

## 1.1.2

### Documentation

- [`df6e04a`](https://github.com/savvy-web/systems/commit/df6e04a39768dc0829a9359c439773d9216847e4) ### Corrected the `savvy` command-tree corpus doc

The `silk://packages/cli/command-tree` corpus doc that ships in the tarball listed the `savvy commit hook(...)` group with a `user-prompt-submit` handler that no longer exists, and prefixed the `savvy commit` and `savvy lint` groups with per-tool `init`/`check` subcommands that were removed earlier. The command tree now matches the shipped CLI: `savvy commit hook(session-start · pre-commit-message · post-commit-verify)` and `savvy lint fmt(...)` with no per-tool `init`/`check`.

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.3.0 | 1.3.1 |

## 1.1.1

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.2.0 | 1.3.0 |

## 1.1.0

### Features

- [`71e4948`](https://github.com/savvy-web/systems/commit/71e4948f861424345b0bb44844f7acc0b3d31a80) ### `savvy lint init` and `savvy commit init` manage a post-commit hook (#122)

`savvy lint init` and `savvy commit init` now create and manage a `.husky/post-commit` hook that restores the executable bit on shell scripts after each commit. This mirrors the existing post-checkout and post-merge hygiene hooks, closing the gap where a commit could strip the execute permission from the very hooks that `post-checkout`/`post-merge` maintained.

### Bug Fixes

- [`71e4948`](https://github.com/savvy-web/systems/commit/71e4948f861424345b0bb44844f7acc0b3d31a80) ### Missing `@effect/*` peers no longer crash the `savvy` CLI or `savvy-mcp` server at load (#126)

`@savvy-web/cli` and `@savvy-web/mcp` now declare `@effect/cluster`, `@effect/rpc`, and `@effect/sql` as direct dependencies. The `@effect/platform-node` root barrel eagerly links these clustering submodules at import time. Without these declarations, a fresh install that did not already provide them indirectly would fail with `ERR_MODULE_NOT_FOUND` before any command could run.

### Changeset push-guard no longer blocks tag and delete pushes (#124)

The `changeset-push-guard` plugin hook no longer triggers on `git push --tags`, `git push --delete`/`-d`, or refspec-deletion pushes (`git push origin :branch`). These push forms cannot introduce unreleased commits, so blocking them on an unreleased-changeset check was a false positive.

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.1.0 | 1.2.0 |

## 1.0.0

### Features

- [`eac6587`](https://github.com/savvy-web/systems/commit/eac6587a9db1f2936703699b9d55134f80b8868e) ### changeset_validate tool

A new `changeset_validate` MCP tool validates changeset files against the section-aware lint rules (CSH001–CSH005). It accepts an optional `dir` path (defaults to `.changeset/`) and returns a structured result with a pass/fail flag, an error count, and per-file diagnostics including file path, rule ID, line, column, and message.

```json
{
  "tool": "changeset_validate",
  "arguments": { "dir": ".changeset" }
}
```

Returns `{ dir, ok, errorCount, messages[] }` where each message has `file`, `rule`, `line`, `column`, and `message` fields.

### classify mode for changeset_inspect

`changeset_inspect` now accepts `mode: "classify"` alongside the existing `branch` and `config` modes. Pass an array of repo-relative file paths and receive the owning package for each, resolved against the workspace configuration.

```json
{
  "tool": "changeset_inspect",
  "arguments": { "mode": "classify", "paths": ["packages/cli/src/index.ts"] }
}
```

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.1.0 | 1.1.0 |

## 0.5.0

### Features

- [`111241c`](https://github.com/savvy-web/systems/commit/111241cefd5d91163871c02d2372a2dfae7cac5c) Adds the `biome_check` MCP tool, a thin proxy that runs Biome over a path and returns structured diagnostics instead of console text. Use `mode: "check"` (the default — lint, format, and organize-imports) or `mode: "lint"`; set `write` to apply safe fixes (`--write`) or `unsafe` to apply unsafe fixes (`--write --unsafe`). The tool parses Biome's gitlab reporter into a typed payload with per-file severity, rule, and message, alongside a markdown summary. Unlike the other savvy-mcp tools, `biome_check` can mutate the working tree when `write` or `unsafe` is set, so it carries no read-only hint.

* [`5242460`](https://github.com/savvy-web/systems/commit/524246022b19465fad0e7a52de021b9804b1c37b) Adds the `changeset_inspect` MCP tool, a read-only changeset analyzer for the changeset-manager workflow. `mode: "branch"` diffs the current branch against its base and classifies every changed file by owning package, returning the affected packages and the unmapped paths to ask the user about; `mode: "config"` surfaces the resolved `.changeset/config.json` (release surfaces, version files, ignore list). Results are returned as typed structured content, replacing the previous bash wrappers that parsed CLI stdout.

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 1.0.1 | 1.1.0 |

## 0.4.2

### Bug Fixes

- [`7cc2c10`](https://github.com/savvy-web/systems/commit/7cc2c105819e7459d99663335dff142f488f1cec) Ship the runtime modules in the published `@savvy-web/mcp` tarball. The package carried a `"files": ["public"]` allowlist that excluded every per-module runtime `.js` file (`runtime.js`, `server.js`, `index.js`, `resources/*`, `tools/*`). npm only force-includes `bin/`, `package.json`, and the README, so the `savvy-mcp` binary imported sibling modules that were never published and crashed on launch with `ERR_MODULE_NOT_FOUND` (affecting 0.4.0 and 0.4.1, breaking the silk plugin's `savvy-mcp` server).

Removing the `files` field lets the clean build-output directory be the implicit allowlist — matching every other package in the repo — so the full runtime ships. A new packaging regression test walks the published module graph against the actual `npm pack` file list to keep entry points and their reachable runtime modules in the tarball.

## 0.4.1

### Dependencies

- | [`c96306d`](https://github.com/savvy-web/systems/commit/c96306d0a7c09b4263dd02358d2dc60ede84ef99) | Dependency | Type | Action | From | To |
  | :-- | :-- | :-- | :-- | :-- | --- |
  | workspaces-effect | dependency | updated | ^1.1.0 | ^1.2.0 |  |
  | Dependency | Type | Action | From | To |  |
  | ----------------------- | ---------- | ------- | ----- | ----- |  |
  | @savvy-web/silk-effects | dependency | updated | 1.0.0 | 1.0.1 |  |

## 0.4.0

### Features

- [`8543348`](https://github.com/savvy-web/systems/commit/85433481b31cfa35ddfe2669dc6217efde327b9e) Adds the `turbo_inspect` tool — a read-only Turborepo inspector over silk-effects' `Turbo` namespace, returning a discriminated-union result keyed by mode (cache\|graph\|affected) — plus the `silk://standards/turbo/*` corpus docs.

### Build System

- [`8543348`](https://github.com/savvy-web/systems/commit/85433481b31cfa35ddfe2669dc6217efde327b9e) Now built with `@savvy-web/bundler`.

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 0.6.1 | 1.0.0 |

## 0.3.1

### Other

- [`6511053`](https://github.com/savvy-web/systems/commit/651105346f97d6e486106c4a2f992e0b2cbbac0f) Upgrades to pnpm v11 deployments

  | Dependency | Type | Action | From | To |
  | --- | --- | --- | --- | --- |
  | @savvy-web/silk-effects | dependency | updated | 0.6.0 | 0.6.1 |

## 0.3.0

## 0.2.1

### Documentation

- [`a9ea047`](https://github.com/savvy-web/systems/commit/a9ea04701507a3d5fb290dbaa1eeb3d5f599a67b) Added package READMEs for `@savvy-web/silk`, `@savvy-web/cli`, and `@savvy-web/mcp`. Each covers installation, quick-start usage, and the package's public surface — the `savvy` commands for the CLI, the drop-in config shim export map for silk, and the tool and resource surface for the MCP server. These READMEs ship with each package and render on its npm page.

## 0.2.0

### Features

- [`38574e2`](https://github.com/savvy-web/systems/commit/38574e29f1e69afde2a52fc7761eda511fa8fabd) ### savvy-mcp server

`@savvy-web/mcp` is the Silk Suite MCP server: the `savvy-mcp` binary starts a stdio Model Context Protocol server that exposes Silk tooling and library knowledge to coding agents. It is spawned by the Silk Suite Claude Code plugins and shares the `@savvy-web/silk-effects` business logic with the `savvy` CLI.

It exposes:

- **`workspace_info` tool** — returns a structured snapshot of the current Silk workspace: runtime, package manager, and a per-workspace summary (name, version, publishability, versioning/tag/release state, and linked/fixed group membership by name). The result is delivered both as a markdown summary and as typed structured JSON. The server resolves the workspace root by walking up from its launch directory, so the tool works even when started from a subdirectory; override the base directory with a bin argument or the `SAVVY_MCP_PROJECT_DIR` environment variable.
- **`silk_docs_search` tool** — a read-only intent search across the Silk documentation corpus using an in-memory Fuse index over each document's title, tags, and summary. Accepts a plain-keyword query plus optional `limit` and `tier` filters; returns ranked matches with the document URI, title, summary, tags, and a normalized high/medium/low confidence label, tie-broken by curated priority. It never returns empty — a no-match query falls back to the top entries with a catalog nudge. Agents use this to locate the right document before fetching it with the resource layer.
- **`silk://catalog` resource** — a curated catalog of Silk knowledge grouped by tier (Standards, Packages, Guides), each entry carrying a "load when" hint so agents read the catalog first and fetch only the resource a task needs.
- **`silk://{+path}` resource template** — serves individual documents from the on-disk corpus by URI path. Documents live under `silk://standards/*`, `silk://packages/<pkg>/*`, and `silk://guides/*`; the catalog lists every addressable path.

The document corpus is compiled at build time by a `build:catalog` script into a validated `manifest.json`. At runtime the server hydrates the Fuse search index from the manifest and serves each document on demand through the resource template.

The `McpContext` public export carries the resource layer, so the barrel also re-exports the types reachable through it — `DocIndex`, `Manifest`, `ManifestEntry`, `SearchResult`, and `SearchOptions` — letting consumers that embed or extend the server work with the manifest and search shapes directly.

The server is built on `@modelcontextprotocol/sdk` with Effect-based service wiring over `@savvy-web/silk-effects`. Effect Schema is the source of truth for tool input and output, bridged to Zod only at the MCP registration boundary. It consumes the external unscoped `api-extractor-llms` npm package as a build-time devDependency to render the generated API-reference tier (see below).

### API-doc generation pipeline

The server's per-package API-reference docs are rendered from in-monorepo library packages' API Extractor models, via `api-extractor-llms`. They occupy the `silk://packages/<pkg>/api/*` tier of the resource tree and are available to agents via `silk_docs_search` and the `silk://{+path}` resource template. The rendered markdown is tracked source content that ships in the published package; only the upstream `.api.json` Extractor models stay out of version control. The catalog `manifest.json` is likewise tracked, and every resource carries an accurate `lastModified` drawn from its git history.

### Body-content search

The Fuse index backing `silk_docs_search` now indexes document bodies at low weight (0.03), in addition to title (0.55), tags (0.30), and summary (0.12). Queries that have no strong title or tag match now surface relevant documents based on body content rather than falling through to the priority-ordered fallback.

### Related-graph see-also boost

`silk_docs_search` results now include a `related` field on each hit, carrying the related document URIs declared in the manifest. The top three ranked results pull in their related neighbors as low-confidence see-also entries (if not already present in the result set), giving agents a broader view of connected content.

```typescript
// Each search hit now includes:
{
  uri: "silk://packages/mcp/overview",
  title: "...",
  related: ["silk://standards/api-model-pipeline", "silk://guides/api-docs-from-api-extractor"],
  // ...
}
```

### Structured query logging

The server emits structured stderr log lines for every `silk_docs_search` invocation. Each line records the raw query string, the resolved result count, and whether the response was a fallback (no Fuse match). Logging goes to stderr only, so it does not affect the MCP stdio protocol.

### Hand-authored corpus content (4 standards + 3 guides)

Seven new documents are part of the Silk knowledge corpus and are indexed at launch:

Standards:

- `silk://standards/api-model-pipeline` — API Extractor model pipeline conventions
- `silk://standards/changeset-format` — changeset file format and style rules
- `silk://standards/dependency-conventions` — dependency declaration conventions
- `silk://standards/semver` — SemVer versioning policy for the Silk Suite

Guides:

- `silk://guides/api-docs-from-api-extractor` — generating API docs from API Extractor models
- `silk://guides/building-a-github-action` — building a GitHub Action with Silk tooling
- `silk://guides/choosing-a-builder` — selecting the right rslib builder for a package

### Docs authoring plugin for the savvy MCP corpus

A new `docs` Claude Code plugin ships alongside the savvy MCP server, turning the documentation corpus into something agents can author and maintain, not just read. The plugin spawns the same shared `savvy-mcp` server and adds a guided authoring workflow on top of it.

What a plugin user gets:

- **`mcp` corpus agent** — an authoring agent that resolves a savvy-web/systems checkout, reads the live front-matter contract, drafts or edits a doc under the standards, packages, or guides tier, verifies it through the `build:catalog` integrity gate, and commits with DCO sign-off or opens a PR. It orients itself through `silk://catalog` and `silk_docs_search` before touching source, so subagent runs follow the same catalog-first discipline as the main session.
- **`/docs:write-guide [topic] [--pr]`** — author a new corpus doc from a topic, defaulting to the guides tier, checking for an overlapping doc first.
- **`/docs:improve [doc-id-or-path] [--pr]`** — improve an existing doc: stale content, over-budget bodies, broken related links, or outdated status.
- **`corpus-authoring` skill** — encodes the front-matter schema, tier assignment, the controlled tag vocabulary with a propose-then-add workflow, and related-id rules, reading the live contract so values never drift from the server's schema.
- **`corpus-verify` skill** — runs the `build:catalog` gate (schema, id uniqueness, tier/directory double-check, tag and related resolution, dead-name check, per-tier body budgets) and reports errors versus body-budget warnings, with both human-readable and JSON output.

A SessionStart orientation hook points the agent at the shared MCP catalog and search tools at the start of each session.

## 0.1.0

### Features

- [`38574e2`](https://github.com/savvy-web/systems/commit/38574e29f1e69afde2a52fc7761eda511fa8fabd) ### savvy-mcp server

`@savvy-web/mcp` is the Silk Suite MCP server: the `savvy-mcp` binary starts a stdio Model Context Protocol server that exposes Silk tooling and library knowledge to coding agents. It is spawned by the Silk Suite Claude Code plugins and shares the `@savvy-web/silk-effects` business logic with the `savvy` CLI.

It exposes:

- **`workspace_info` tool** — returns a structured snapshot of the current Silk workspace: runtime, package manager, and a per-workspace summary (name, version, publishability, versioning/tag/release state, and linked/fixed group membership by name). The result is delivered both as a markdown summary and as typed structured JSON. The server resolves the workspace root by walking up from its launch directory, so the tool works even when started from a subdirectory; override the base directory with a bin argument or the `SAVVY_MCP_PROJECT_DIR` environment variable.
- **`silk_docs_search` tool** — a read-only intent search across the Silk documentation corpus using an in-memory Fuse index over each document's title, tags, and summary. Accepts a plain-keyword query plus optional `limit` and `tier` filters; returns ranked matches with the document URI, title, summary, tags, and a normalized high/medium/low confidence label, tie-broken by curated priority. It never returns empty — a no-match query falls back to the top entries with a catalog nudge. Agents use this to locate the right document before fetching it with the resource layer.
- **`silk://catalog` resource** — a curated catalog of Silk knowledge grouped by tier (Standards, Packages, Guides), each entry carrying a "load when" hint so agents read the catalog first and fetch only the resource a task needs.
- **`silk://{+path}` resource template** — serves individual documents from the on-disk corpus by URI path. Documents live under `silk://standards/*`, `silk://packages/<pkg>/*`, and `silk://guides/*`; the catalog lists every addressable path.

The document corpus is compiled at build time by a `build:catalog` script into a validated `manifest.json`. At runtime the server hydrates the Fuse search index from the manifest and serves each document on demand through the resource template.

The `McpContext` public export carries the resource layer, so the barrel also re-exports the types reachable through it — `DocIndex`, `Manifest`, `ManifestEntry`, `SearchResult`, and `SearchOptions` — letting consumers that embed or extend the server work with the manifest and search shapes directly.

The server is built on `@modelcontextprotocol/sdk` with Effect-based service wiring over `@savvy-web/silk-effects`. Effect Schema is the source of truth for tool input and output, bridged to Zod only at the MCP registration boundary. It consumes the external unscoped `api-extractor-llms` npm package as a build-time devDependency to render the generated API-reference tier (see below).

### Ephemeral API-doc generation pipeline

The server generates per-package API-reference docs at startup from in-monorepo library packages' API Extractor models, via `api-extractor-llms`. The generated docs occupy the `silk://packages/<pkg>/api/*` tier of the resource tree and are available immediately to agents via `silk_docs_search` and the `silk://{+path}` resource template. Generation is ephemeral — docs are produced on demand during the build phase and are not checked into the repo.

### Body-content search

The Fuse index backing `silk_docs_search` now indexes document bodies at low weight (0.03), in addition to title (0.55), tags (0.30), and summary (0.12). Queries that have no strong title or tag match now surface relevant documents based on body content rather than falling through to the priority-ordered fallback.

### Related-graph see-also boost

`silk_docs_search` results now include a `related` field on each hit, carrying the related document URIs declared in the manifest. The top three ranked results pull in their related neighbors as low-confidence see-also entries (if not already present in the result set), giving agents a broader view of connected content.

```typescript
// Each search hit now includes:
{
  uri: "silk://packages/mcp/overview",
  title: "...",
  related: ["silk://standards/api-model-pipeline", "silk://guides/api-docs-from-api-extractor"],
  // ...
}
```

### Structured query logging

The server emits structured stderr log lines for every `silk_docs_search` invocation. Each line records the raw query string, the resolved result count, and whether the response was a fallback (no Fuse match). Logging goes to stderr only, so it does not affect the MCP stdio protocol.

### Hand-authored corpus content (4 standards + 3 guides)

Seven new documents are part of the Silk knowledge corpus and are indexed at launch:

Standards:

- `silk://standards/api-model-pipeline` — API Extractor model pipeline conventions
- `silk://standards/changeset-format` — changeset file format and style rules
- `silk://standards/dependency-conventions` — dependency declaration conventions
- `silk://standards/semver` — SemVer versioning policy for the Silk Suite

Guides:

- `silk://guides/api-docs-from-api-extractor` — generating API docs from API Extractor models
- `silk://guides/building-a-github-action` — building a GitHub Action with Silk tooling
- `silk://guides/choosing-a-builder` — selecting the right rslib builder for a package

### Docs authoring plugin for the savvy MCP corpus

A new `docs` Claude Code plugin ships alongside the savvy MCP server, turning the documentation corpus into something agents can author and maintain, not just read. The plugin spawns the same shared `savvy-mcp` server and adds a guided authoring workflow on top of it.

What a plugin user gets:

- **`mcp` corpus agent** — an authoring agent that resolves a savvy-web/systems checkout, reads the live front-matter contract, drafts or edits a doc under the standards, packages, or guides tier, verifies it through the `build:catalog` integrity gate, and commits with DCO sign-off or opens a PR. It orients itself through `silk://catalog` and `silk_docs_search` before touching source, so subagent runs follow the same catalog-first discipline as the main session.
- **`/docs:write-guide [topic] [--pr]`** — author a new corpus doc from a topic, defaulting to the guides tier, checking for an overlapping doc first.
- **`/docs:improve [doc-id-or-path] [--pr]`** — improve an existing doc: stale content, over-budget bodies, broken related links, or outdated status.
- **`corpus-authoring` skill** — encodes the front-matter schema, tier assignment, the controlled tag vocabulary with a propose-then-add workflow, and related-id rules, reading the live contract so values never drift from the server's schema.
- **`corpus-verify` skill** — runs the `build:catalog` gate (schema, id uniqueness, tier/directory double-check, tag and related resolution, dead-name check, per-tier body budgets) and reports errors versus body-budget warnings, with both human-readable and JSON output.

A SessionStart orientation hook points the agent at the shared MCP catalog and search tools at the start of each session.

### Patch Changes

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 0.5.0 | 0.6.0 |

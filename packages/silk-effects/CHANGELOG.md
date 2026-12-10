# @savvy-web/silk-effects

## 15.0.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/markdown | dependency | updated | 0.38.0 | 0.39.0 |
| @effected/markdown-lint | dependency | updated | 0.5.1 | 0.5.2 |
| @effected/package-json | dependency | updated | 0.35.4 | 0.35.5 |
| @effected/changesets | peerDependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/commands | peerDependency | updated | ^0.26.0 | ^0.27.0 |
| @effected/git | peerDependency | updated | ^0.45.0 | ^0.46.0 |
| @effected/npm | peerDependency | updated | ^0.38.0 | ^0.39.0 |

[#974][#974]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#974]: https://github.com/savvy-web/systems/pull/974

## 15.0.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/package-json | dependency | updated | 0.35.3 | 0.35.4 |
| @effected/walker | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/git | peerDependency | updated | ^0.44.0 | ^0.45.0 |

[#968][#968]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#968]: https://github.com/savvy-web/systems/pull/968

## 15.0.3

### Refactoring

- `ReposDrift`, `ReposManager.deregister` and the changesets release-surface fallback read a file that may be missing through `@effected/files`' `AtomicFile.readFileStringOption` instead of matching `NotFound` by hand. Only a missing file still counts as absent; any other read failure fails as before [#963][#963]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/files | dependency | updated | 0.12.0 | 0.13.0 |
| @effected/package-json | dependency | updated | 0.35.2 | 0.35.3 |
| @savvy-web/silk-core | dependency | updated | 0.7.4 | 0.7.5 |
| @effected/changesets | peerDependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/git | peerDependency | updated | ^0.43.0 | ^0.44.0 |
| @effected/npm | peerDependency | updated | ^0.37.0 | ^0.38.0 |
| @effected/templates | peerDependency | updated | ^0.23.0 | ^0.24.0 |
| @effected/workspaces | peerDependency | updated | ^0.51.0 | ^0.52.0 |

[#963][#963]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#963]: https://github.com/savvy-web/systems/pull/963

## 15.0.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/files | dependency | updated | 0.11.0 | 0.12.0 |
| @effected/markdown | dependency | updated | 0.37.0 | 0.38.0 |
| @effected/markdown-lint | dependency | updated | 0.5.0 | 0.5.1 |
| @effected/package-json | dependency | updated | 0.35.1 | 0.35.2 |
| @effected/yaml | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/changesets | peerDependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/commands | peerDependency | updated | ^0.25.0 | ^0.26.0 |
| @effected/git | peerDependency | updated | ^0.42.0 | ^0.43.0 |

[#955][#955]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#955]: https://github.com/savvy-web/systems/pull/955

## 15.0.1

### Bug Fixes

- `Changesets.changelogInfoFromEnv` provides the HTTP client the updated `@effected/github` client layer now requires, so changelog attribution keeps working with no change for hosts
- The `.repos/config.json` lock is taken through `@effected/files`' `AtomicFile.withLock`: a run no longer removes a lock that another process has taken over, and taking over a stale lock (older than 60 seconds) lets exactly one caller win. The 2-second wait and the error message that names the lock file are unchanged
- Checking whether a vendored repo already has its pinned commit now uses `Git.objectInfo`, which reports a missing commit as an answer rather than parsing a git failure [#951][#951]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/files | dependency | updated | 0.9.0 | 0.11.0 |
| @effected/glob | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/jsonc | dependency | updated | 0.26.0 | 0.27.0 |
| @effected/markdown | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/markdown-lint | dependency | updated | 0.4.0 | 0.5.0 |
| @effected/package-json | dependency | updated | 0.34.0 | 0.35.1 |
| @effected/toml | dependency | updated | 0.23.0 | 0.24.0 |
| @effected/walker | dependency | updated | 0.34.0 | 0.36.0 |
| @effected/yaml | dependency | updated | 0.32.0 | 0.33.0 |
| @savvy-web/silk-core | dependency | updated | 0.7.3 | 0.7.4 |
| @effected/changesets | peerDependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/commands | peerDependency | updated | ^0.23.0 | ^0.25.0 |
| @effected/git | peerDependency | updated | ^0.40.0 | ^0.42.0 |
| @effected/github | peerDependency | updated | ^0.36.0 | ^0.38.0 |
| @effected/npm | peerDependency | updated | ^0.36.0 | ^0.37.0 |
| @effected/templates | peerDependency | updated | ^0.22.0 | ^0.23.0 |
| @effected/workspaces | peerDependency | updated | ^0.50.0 | ^0.51.0 |

[#951][#951]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#951]: https://github.com/savvy-web/systems/pull/951

## 15.0.0

### Breaking Changes

#### `Changesets.changelogFunctions` is removed

- The zero-config changelog build had no `changelogInfo`. It never looked a commit up, so every line rendered without a PR link or author credit, and the only sign was a warning per commit. A host that default-exported it lost attribution silently. Every host now builds its functions with `Changesets.makeChangelogFunctions` and chooses where commit metadata comes from.

- **Migration:** replace `export default Changesets.changelogFunctions` with a build that passes `changelogInfo`:

```typescript
import { Changesets } from "@savvy-web/silk-effects";

export default Changesets.makeChangelogFunctions({
  logMode: process.env.GITHUB_ACTIONS === "true" ? "github" : "stderr",
  changelogInfo: Changesets.changelogInfoFromEnv(process.env, { userAgent: "my-host" }),
});
```

- Or name `@savvy-web/changelog` as the changelog id, which does exactly this.

#### `Changelog.formatReleaseLine` and `formatDependencyReleaseLine` take an options object

- Their trailing `logMode` argument is now a `MakeChangelogFunctionsOptions` object, so a caller can pass `changelogInfo` as well as the log mode. Calls with the same `changelogInfo` layer (or none) and log mode now share one build, so the attribution-off warning appears once across a run rather than once per line, and concurrent lookups batch into one GitHub query.

- **Migration:** change `Changelog.formatReleaseLine(changeset, type, options, "github")` to `Changelog.formatReleaseLine(changeset, type, options, { logMode: "github", changelogInfo })`.

### Features

#### `Changesets.changelogInfoFromEnv`

- Builds the `changelogInfo` for `makeChangelogFunctions` from an environment record. It reads `GITHUB_TOKEN`, and the server from `GITHUB_API_URL`, or `GITHUB_GRAPHQL_URL` mapped to its REST root. It returns `undefined` when no token is set. The host passes its own environment; the engine still reads none.

#### One warning when attribution is off

- A build with no `changelogInfo` now warns once, on its first lookup, and says why: no `changelogInfo` was given, so lines render without PR links or author credit. It used to repeat `no GitHub client configured` for every commit. A configured build whose lookup fails still warns per commit.

## 14.2.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/files | dependency | updated | 0.8.1 | 0.9.0 |
| @effected/github-references | dependency | updated | 0.15.0 | 0.16.0 |
| @effected/glob | dependency | updated | 0.23.2 | 0.24.0 |
| @effected/jsonc | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/markdown | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/markdown-lint | dependency | updated | 0.3.5 | 0.4.0 |
| @effected/package-json | dependency | updated | 0.33.3 | 0.34.0 |
| @effected/toml | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/walker | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/yaml | dependency | updated | 0.31.0 | 0.32.0 |
| @savvy-web/silk-core | dependency | updated | 0.7.2 | 0.7.3 |
| @effected/changesets | peerDependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/commands | peerDependency | updated | ^0.22.0 | ^0.23.0 |
| @effected/git | peerDependency | updated | ^0.39.0 | ^0.40.0 |
| @effected/github | peerDependency | updated | ^0.35.0 | ^0.36.0 |
| @effected/npm | peerDependency | updated | ^0.35.0 | ^0.36.0 |
| @effected/templates | peerDependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/workspaces | peerDependency | updated | ^0.49.0 | ^0.50.0 |
| effect | peerDependency | updated | ~4.1.0 | ~4.2.0 |

## 14.2.0

### Features

#### `RegenMerge` for merged dependency changesets

- `Changesets.DepsRegen` plan write entries now carry an optional `merge` field describing a merge into a pending dependency changeset. The new `RegenMerge` class and `RegenMergeSchema` are exported from the changesets namespace.

### Bug Fixes

- `changeset deps regen` no longer writes a `-deps-2.md` duplicate beside a pending dependency changeset on main. It merges into the pending file instead, keeping its From (the last release's version) and taking the branch's To. Rows that net to no change drop out, and a merge that empties the file deletes it.
- Repos drift detection and `deregister` are scoped to submodules under `.repos/`. A submodule elsewhere, such as an okfit mounted bundle, is no longer reported as `orphanGitmodulesEntry`, and no repos action touches its `.gitmodules` section.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | peerDependency | updated | ^0.38.0 | ^0.39.0 |

## 14.1.0

### Breaking Changes

#### BranchAnalyzer.layer Requires FileSystem and Path

- `Changesets.BranchAnalyzer.layer` now requires `FileSystem` and `Path` as well as `ConfigInspector` and `ChildProcessSpawner`. Its type is `Layer<BranchAnalyzer, never, ConfigInspector | ChildProcessSpawner | FileSystem | Path>`. The `@effected/git` 0.37 `Git.layer` it composes resolves both services when it is built.
- A program that provides `NodeServices.layer` under it already supplies all three and needs no change. One that provided only a `ChildProcessSpawner` layer no longer type-checks: provide `NodeServices.layer`, or add `FileSystem` and `Path` layers next to the spawner.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/files | dependency | updated | 0.4.0 | 0.8.0 |
| @effected/markdown | dependency | updated | 0.32.0 | 0.35.0 |
| @effected/markdown-lint | dependency | updated | 0.3.2 | 0.3.5 |
| @effected/package-json | dependency | updated | 0.32.3 | 0.33.3 |
| @effected/toml | dependency | updated | 0.20.0 | 0.22.0 |
| @effected/walker | dependency | updated | 0.32.0 | 0.33.0 |
| @savvy-web/silk-core | dependency | updated | 0.7.1 | 0.7.2 |
| @effected/changesets | peerDependency | updated | ^0.9.0 | ^0.13.0 |
| @effected/git | peerDependency | updated | ^0.34.0 | ^0.37.0 |
| @effected/templates | peerDependency | updated | ^0.20.0 | ^0.21.0 |

## 14.0.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/files | dependency | updated | 0.3.0 | 0.4.0 |
| @effected/markdown | dependency | updated | 0.30.0 | 0.32.0 |
| @effected/markdown-lint | dependency | updated | 0.3.0 | 0.3.2 |
| @effected/package-json | dependency | updated | 0.32.2 | 0.32.3 |
| @effected/walker | dependency | updated | 0.31.0 | 0.31.0 |
| @effected/yaml | dependency | updated | 0.30.0 | 0.31.0 |
| @effected/changesets | peerDependency | updated | ^0.7.0 | ^0.9.0 |

## 14.0.2

### Bug Fixes

- `ChangesetLinter` now lints with `noInlineConfig`, so a changeset's own `<!-- markdownlint-disable -->` comments cannot silence its CSH and CF findings. `@effected/markdown-lint` 0.3.0 began honouring inline comments by default; this keeps the validation gate as strict as it was before.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.23.0 | 0.23.1 |
| @effected/markdown | dependency | updated | 0.29.0 | 0.30.0 |
| @effected/markdown-lint | dependency | updated | 0.2.0 | 0.3.0 |
| @effected/changesets | peerDependency | updated | ^0.6.0 | ^0.7.0 |

## 14.0.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.7.0 | 0.7.1 |
| @effected/git | peerDependency | updated | ^0.33.0 | ^0.34.0 |
| @effected/github | peerDependency | updated | ^0.33.0 | ^0.34.0 |
| @effected/workspaces | peerDependency | updated | ^0.48.0 | ^0.49.0 |

## 14.0.0

### Breaking Changes

- `BiomeSyncError` no longer has a free-form `reason` string. It now carries a `code` (the new `BiomeSyncErrorCode`: `"read-failed"`, `"parse-failed"`, `"edit-failed"` or `"write-failed"`) naming the stage that failed, and a `cause` holding the original filesystem or JSONC error unchanged. The `message` is derived from `path` and `code` and no longer includes the underlying error text. Code that built a `BiomeSyncError` with `reason` must pass `code` and `cause` instead, and code that inspected the failure should match on `code`, not on message text. `BiomeSyncErrorCode` is exported from `@savvy-web/silk-core` and re-exported from `@savvy-web/silk-effects`.

### Features

- `Lint.PnpmWorkspace` gains `formatContentSync`, `formatContentResult` and `formatContentEffect`, which stringify sorted `pnpm-workspace.yaml` content to the same canonical bytes as the lint handler without a Promise. A synchronous caller can now call it directly, and an Effect caller gets a typed `YamlStringifyError` instead of a defect. The Promise-returning `formatContent` now delegates to `formatContentSync`, so its output is unchanged, and it is deprecated in favour of the new forms; it will be removed in the next major.

* `Repos.ReposSyncReport` gains `advanced` and `skippedDirty`. `ReposManager.sync` now compares a populated checkout's `HEAD` with the gitlink the superproject records (staged first, then committed). A clean checkout that is behind is checked out onto that commit, verified and reported in `advanced`. A dirty one is left untouched and reported in `skippedDirty`. `upToDate` now means nothing changed.

- `ReposManager.sync` accepts an optional `onStep` that reports per-repo progress: a `Started` step naming every manifest entry, then `RepoStarted` and `RepoSynced` for each repo, where `RepoSynced` fires once that repo is on disk and locked again and carries the actions it took. A caller can report what already landed if a later repo fails. The returned report is unchanged. The new `ReposSyncStep`, `ReposSyncAction` and `ReposSyncOptions` types are exported from the `Repos` namespace.

### Bug Fixes

- `sync`, `pin` and the other lockdown-bracketed operations work inside a linked git worktree. The module gitdir is resolved through the worktree's `.git` file, so its fallback lands under the worktree's own git dir rather than running through the file. A pointer under that git dir passes the containment guard, and a module-gitdir probe that fails because the path runs through a file is skipped instead of aborting the command. `ReposDrift` and `deregister` resolve the modules root the same way.
- `ReposManager.restore` fetches the recorded gitlink from the vendored repo's `origin` when the shallow clone lacks it, so the `restore` that `skippedDirty` points to works after a pulled repin. `sync` advances a checkout the same way, fetching and checking out inside the vendored repo, so a present repo with no `.gitmodules` section advances instead of failing in `git submodule update`.

* `localRegistrationDivergence` no longer calls a live registration stale. When local git config registers a submodule whose section `.gitmodules` still declares but the manifest does not, drift now reports a mid-add/remove transition with a non-destructive remedy (finish or revert the add/remove) instead of prescribing `deregister`. A registration absent from both `.gitmodules` and the manifest keeps the deregister remedy, now with a note that local git config is shared across branches, so switching back to a branch that still vendors the path is the cheaper fix.

* `ReposManager.deregister` now refuses a section `.gitmodules` still declares, and refuses rather than guesses when `.gitmodules` cannot be parsed. `savvy repos deregister` no longer offers such a registration in its picker, and the `repos_manage` description lists the new refusal.

* A registration backing a section that a manifest entry claims by its `path` under a diverged (re-slugged) name is reported as that entry's own divergence, with its canonical path and a re-vendor remedy, rather than as a transition pointing at an `orphanGitmodulesEntry` that does not exist. `deregister` refuses it with the same re-vendor remedy, and the picker never offers it.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.6.6 | 0.7.0 |
| @effected/git | peerDependency | updated | ^0.32.0 | ^0.33.0 |

## 13.0.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/walker | dependency | updated | 0.29.0 | 0.30.0 |
| @effected/github | peerDependency | updated | ^0.32.0 | ^0.33.0 |

## 13.0.0

### Breaking Changes

- `@effected/npm` is now a required peer dependency. `@effected/changesets` 0.6.0 requires it, and silk-effects takes `@effected/changesets` as a peer, so install `@effected/npm` next to it.
- `Lint.PackageManager` no longer includes `"yarn"`, and `Command.getExecPrefix` no longer accepts it. The `@effected` kit dropped yarn as a package manager it runs tools through. In a yarn repository, `Command.detectPackageManager` now returns `"npm"`, so the lint-staged handlers look for their tools through `npx --no --`. The commit hooks are unaffected: `Commitlint.detectPackageManager` still reports `"yarn"` for a yarn repository.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/package-json | dependency | updated | 0.32.1 | 0.32.2 |
| @savvy-web/silk-core | dependency | updated | 0.6.5 | 0.6.6 |
| @effected/changesets | peerDependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/commands | peerDependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/workspaces | peerDependency | updated | ^0.47.0 | ^0.48.0 |
| @effected/npm | peerDependency | added | — | ^0.35.0 |

## 12.1.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.21.0 | 0.22.0 |
| @effected/walker | dependency | updated | 0.28.0 | 0.29.0 |

## 12.1.2

### Bug Fixes

- The `savvy` and `savvy-mcp` tools now pin their whole dependency closure exactly. A fresh install runs the same `effect`, `@effected/*` and in-repo package versions they were tested with, so a later Effect or kit patch can no longer change their behaviour or break them at import without a new release. `@savvy-web/silk`, `@savvy-web/cli`, `@savvy-web/mcp` and `@savvy-web/changelog` publish plain versions for every kit dependency and for `@savvy-web/silk-effects`. `@savvy-web/silk-effects` does the same for `@savvy-web/silk-core` and its regular kit dependencies.

- `@savvy-web/silk-effects` and `@savvy-web/silk-core` keep their `peerDependencies` as ranges, so code that imports them as libraries still shares one copy of `effect` and the kit with its host. `@savvy-web/mcp`, `@savvy-web/silk` and `@savvy-web/changelog` now also declare `@effected/jsonc`, `@effected/toml` and `@effected/yaml`, which `@effected/markdown` needs to read changeset front matter.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/files | dependency | updated | ^0.3.0 | 0.3.0 |
| @effected/github-references | dependency | updated | ^0.15.0 | 0.15.0 |
| @effected/glob | dependency | updated | ^0.21.0 | 0.21.0 |
| @effected/jsonc | dependency | updated | ^0.25.0 | 0.25.0 |
| @effected/markdown | dependency | updated | ^0.29.0 | 0.29.0 |
| @effected/markdown-lint | dependency | updated | ^0.2.0 | 0.2.0 |
| @effected/package-json | dependency | updated | ^0.32.1 | 0.32.1 |
| @effected/toml | dependency | updated | ^0.20.0 | 0.20.0 |
| @effected/walker | dependency | updated | ^0.28.0 | 0.28.0 |
| @effected/yaml | dependency | updated | ^0.30.0 | 0.30.0 |
| @savvy-web/silk-core | dependency | updated | 0.6.4 | 0.6.5 |
| @effected/changesets | peerDependency | updated | ^0.4.0 | ^0.5.0 |
| @effected/workspaces | peerDependency | updated | ^0.46.0 | ^0.47.0 |

## 12.1.1

### Bug Fixes

- The `Lint` workspace helpers keep their best-effort fallback on `@effected/workspaces` 0.46. That release made the sync package discovery throw `WorkspaceDiscoveryError` or `WorkspacePatternError` for an unreadable, unparseable or unexpandable workspace manifest, where it used to return an empty list. The lint-staged handlers again treat such a workspace as having no leaf packages instead of crashing, and any other error still propagates.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/package-json | dependency | updated | ^0.32.0 | ^0.32.1 |
| @effected/walker | dependency | updated | ^0.27.0 | ^0.28.0 |
| @savvy-web/silk-core | dependency | updated | 0.6.3 | 0.6.4 |
| @effected/workspaces | peerDependency | updated | ^0.45.0 | ^0.46.0 |

## 12.1.0

### Features

#### Front-matter rules in `ChangesetLinter`

- `ChangesetLinter` now runs through `@effected/changesets/lint` and, alongside CSH001-CSH005, reports the kit's front-matter rules:

- CF001: a front matter block must be present, valid YAML, and a mapping

- CF002: front-matter keys must be package names

- CF003: release type values must be valid bump types

- CF004: each key must name a workspace package. This rule only runs when the new optional `{ packages }` option is passed to `validateContent`, `validateFile` or `validate`

- `ChangesetLinterOptions` is a new exported type for that option.

- Files that previously passed can now produce findings. A changeset with no front matter block now fails CF001.

#### One definition of the CSH rules

- CSH001-CSH005 are now written once, as `@effected/markdown-lint` rules, and the duplicate micromark `markdownlint` implementation is gone. The `Changesets.Markdownlint*Rule` exports and `SilkChangesetsRules` are produced from those definitions through `MarkdownlintAdapter` and are typed `MarkdownlintRule` instead of markdownlint's `Rule`. Run through markdownlint, they now report exactly what the programmatic linter reports: indented code blocks are flagged by CSH003 and CSH005 table findings are reported at the table line.

### Bug Fixes

- CSH005 row errors now read as plain messages, for example "Invalid dependency type 'x'. Valid types are: ...", instead of raw Schema errors

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| markdownlint | devDependency | removed | ^0.41.1 | — |
| @effected/markdown-lint | dependency | added | — | ^0.2.0 |

## 12.0.0

### Breaking Changes

#### The Changesets engine now runs on `@effected/changesets` and `@effected/github`

- The `Changesets` namespace no longer depends on the eight `@changesets/*` packages or `@manypkg/get-packages`. It runs on `@effected/changesets` and `@effected/github`. Release output is byte-identical to `changeset version`.

- `@effected/changesets` and `@effected/github` are now required peer dependencies. Install both next to `effect` and the other `@effected/*` peers.

- The GitHub service layer now requires `ChangelogInfo` from `@effected/github`: `Layer<GitHubService, never, ChangelogInfo>`. Provide it when you build the layer.

- The `ReleasePlanner` layer now requires `WorkspaceDiscovery` and `Git` in its environment.

- Every peer range is now spelled through the effected peers catalog, so the published peers read `effect ~4.1.0` and a minor caret for each `@effected/*` package. Peer ranges moved up one minor with the Effect 4.1.3 kit. [#871][#871]

* `TurboInspector` now defaults its task to `build` instead of `build:dev`. Callers that relied on the default to inspect the dev build must pass `build:dev` explicitly.

### Bug Fixes

- `Command.findSavvyLint`'s dogfood fallback now runs `packages/cli/src/bin.ts`. [#871][#871]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @changesets/apply-release-plan | dependency | removed | ^8.1.1 | — |
| @changesets/assemble-release-plan | dependency | removed | ^7.0.0 | — |
| @changesets/config | dependency | removed | ^4.0.1 | — |
| @changesets/get-github-info | dependency | removed | ^1.0.1 | — |
| @changesets/get-release-plan | dependency | removed | ^5.0.2 | — |
| @changesets/pre | dependency | removed | ^3.0.0 | — |
| @changesets/read | dependency | removed | ^1.0.1 | — |
| @manypkg/get-packages | dependency | removed | ^3.1.0 | — |
| @effected/files | dependency | updated | ^0.1.0 | ^0.3.0 |
| @effected/github-references | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/glob | dependency | updated | ^0.19.0 | ^0.21.0 |
| @effected/jsonc | dependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/markdown | dependency | updated | ^0.27.0 | ^0.29.0 |
| @effected/package-json | dependency | updated | ^0.30.0 | ^0.32.0 |
| @effected/toml | dependency | updated | ^0.19.1 | ^0.20.0 |
| @effected/walker | dependency | updated | ^0.25.1 | ^0.27.0 |
| @effected/yaml | dependency | updated | ^0.29.0 | ^0.30.0 |
| @savvy-web/silk-core | dependency | updated | 0.6.2 | 0.6.3 |
| @effected/commands | peerDependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/git | peerDependency | updated | ^0.30.0 | ^0.32.0 |
| @effected/templates | peerDependency | updated | ^0.18.0 | ^0.20.0 |
| @effected/workspaces | peerDependency | updated | ^0.43.0 | ^0.45.0 |
| effect | peerDependency | updated | ~4.1.2 | ~4.1.0 |
| import-meta-resolve | dependency | added | — | ^4.2.0 |
| @effected/changesets | peerDependency | added | — | ^0.4.0 |
| @effected/github | peerDependency | added | — | ^0.32.0 |

[#871][#871]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#871]: https://github.com/savvy-web/systems/pull/871

## 11.0.2

### Bug Fixes

- `ReposDrift.check` now reads submodule registrations from the repository's local git config rather than the merged view, so a `submodule.*` section that only global or system config carries is no longer reported as a stale local registration. `deregister` could never clear those sections, because it removes local ones only.

### Refactoring

- `ReposManager.deregister` reads the local config with `configList`'s `scope` option, replacing its own lookup of a linked worktree's config file. `ReposConfigStore.write` replaces the manifest with `AtomicFile.write` from the new `@effected/files` dependency, so a failed write leaves no temp file behind and the write now reaches disk before the rename. If the manifest is a symlink, the write now lands on the link's target and the link stays, where it used to replace the link. [#865][#865]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/jsonc | dependency | updated | ^0.23.0 | ^0.24.0 |
| @effected/markdown | dependency | updated | ^0.26.0 | ^0.27.0 |
| @effected/package-json | dependency | updated | ^0.29.0 | ^0.30.0 |
| @effected/toml | dependency | updated | ^0.19.0 | ^0.19.1 |
| @effected/walker | dependency | updated | ^0.25.0 | ^0.25.1 |
| @effected/yaml | dependency | updated | ^0.28.0 | ^0.29.0 |
| @savvy-web/silk-core | dependency | updated | 0.6.1 | 0.6.2 |
| @effected/templates | peerDependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/workspaces | peerDependency | updated | ^0.42.0 | ^0.43.0 |
| @effected/files | dependency | added | — | ^0.1.0 |

[#865][#865]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#865]: https://github.com/savvy-web/systems/pull/865

## 11.0.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/glob | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/jsonc | dependency | updated | ^0.22.0 | ^0.23.0 |
| @effected/markdown | dependency | updated | ^0.25.0 | ^0.26.0 |
| @effected/package-json | dependency | updated | ^0.28.0 | ^0.29.0 |
| @effected/toml | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/walker | dependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/yaml | dependency | updated | ^0.27.0 | ^0.28.0 |
| @savvy-web/silk-core | dependency | updated | 0.6.0 | 0.6.1 |
| @effected/commands | peerDependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/git | peerDependency | updated | ^0.29.0 | ^0.30.0 |
| @effected/templates | peerDependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/workspaces | peerDependency | updated | ^0.41.0 | ^0.42.0 |
| effect | peerDependency | updated | ~4.1.1 | ~4.1.2 |

[#862][#862]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#862]: https://github.com/savvy-web/systems/pull/862

## 11.0.0

### Breaking Changes

- Peer dependency ranges tightened: `effect` is now `~4.1.1` (previously `^4.0.0`), and the `@effected/*` kit peers moved to their current minors (for example `@effected/workspaces` `^0.41.0`, previously `^0.40.0`). Consumers on `effect` 4.0.x no longer satisfy the peer range and must upgrade to `effect` 4.1.x. Kit peers affected: `@effected/commands` `^0.19.0`, `@effected/git` `^0.29.0`, `@effected/templates` `^0.16.0`, `@effected/workspaces` `^0.41.0`. [#855][#855]

### Bug Fixes

- The commit-message pre-tool-use guard now checks chained commands. `Commitlint.parseBashCommand` used to drop shell operators and inspect only the first words, so the guard skipped these shapes entirely:

- `git add -A && git commit -m "…"`

- `cd pkg && git commit …`

- `FOO=1 git commit …`

- a `gh pr create` that follows a `;`

- The command is now split on its control operators (`&&`, `||`, `;`, `|`, `&` and subshell parentheses) and on unquoted newlines, leading variable assignments are skipped, and the first `git commit` or `gh pr create`/`edit` is classified. A later command's flags no longer leak into the commit's: `git commit -m "…" && git push --no-verify` no longer reports `noVerify`. An operator inside a quoted message is still part of the message. A newline inside quotes or `$(…)` does not split, a backslash-continued line is joined, and a heredoc body is treated as input text, never as commands. [#855][#855]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/glob | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/jsonc | dependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/markdown | dependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/package-json | dependency | updated | ^0.27.0 | ^0.28.0 |
| @effected/toml | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/walker | dependency | updated | ^0.22.0 | ^0.24.0 |
| @effected/yaml | dependency | updated | ^0.26.0 | ^0.27.0 |
| @savvy-web/silk-core | dependency | updated | 0.5.3 | 0.6.0 |
| @effected/commands | peerDependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/git | peerDependency | updated | ^0.27.0 | ^0.29.0 |
| @effected/templates | peerDependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/workspaces | peerDependency | updated | ^0.40.0 | ^0.41.0 |
| effect | peerDependency | updated | ^4.0.0 | ~4.1.1 |

[#855][#855]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#855]: https://github.com/savvy-web/systems/pull/855

## 10.2.1

### Bug Fixes

- `Repos` reads a submodule's `.git` pointer file by git's own rules (`@effected/git`'s `GitFile`). A pointer git refuses, such as `gitdir:` with no space, is no longer followed; the name-based module path is used instead, as it already was for a pointer that escapes the repository.

### Refactoring

- `Lint`'s `Command.findRoot` and the commitlint DCO detection find the nearest marker with `@effected/walker`'s synchronous upward walk instead of a hand-written loop. The roots they find are unchanged. [#841][#841]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/glob | dependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/jsonc | dependency | updated | ^0.20.1 | ^0.21.0 |
| @effected/markdown | dependency | updated | ^0.23.0 | ^0.24.0 |
| @effected/package-json | dependency | updated | ^0.26.1 | ^0.27.0 |
| @effected/toml | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/walker | dependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/yaml | dependency | updated | ^0.25.1 | ^0.26.0 |
| @savvy-web/silk-core | dependency | updated | 0.5.2 | 0.5.3 |
| @effected/commands | peerDependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/git | peerDependency | updated | ^0.26.0 | ^0.27.0 |
| @effected/templates | peerDependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/workspaces | peerDependency | updated | ^0.39.0 | ^0.40.0 |

[#841][#841]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#841]: https://github.com/savvy-web/systems/pull/841

## 10.2.0

### Bug Fixes

- The changeset linter now handles CRLF frontmatter, and reported line numbers are relative to the file (a heading on line 5 of the file reports line 5, not line 2). A `---` pair in the middle of a document is no longer treated as frontmatter.
- `Repos` derives a repository's default name with a proper Git remote parser, so an scp-style remote without a slash (`git@host:repo.git`) now yields `repo` instead of `git@host:repo`. Input is trimmed.
- The commitlint hook's open-issues diagnostic validates `gh` output against a schema. A non-zero `gh` exit or wrong-shaped JSON now yields no issues and is not cached. [#835][#835]

### Refactoring

- Removed the `Commitlint` exports `parsePackageManagerField`, `detectFromLockfiles` and the `LockfilePresence` type. They had no remaining consumers. `Commitlint.detectPackageManager` keeps its signature but now uses the same package manager detector as `Lint`'s `Command`, so its results can differ in a few edge cases:

- `pnpm-workspace.yaml` takes precedence over the `packageManager` field

- A bare `bun.lock` or `yarn.lock` with no `packageManager` field resolves to `npm`

- A `devEngines.packageManager` array is no longer read

- An unparseable `package.json` resolves to `npm`

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/jsonc | dependency | updated | ^0.20.0 | ^0.20.1 |
| @effected/package-json | dependency | updated | ^0.26.0 | ^0.26.1 |
| @effected/walker | dependency | updated | ^0.20.1 | ^0.21.0 |
| @effected/commands | peerDependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/git | peerDependency | updated | ^0.25.0 | ^0.26.0 |

[#835][#835]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#835]: https://github.com/savvy-web/systems/pull/835

## 10.1.0

### Bug Fixes

- `readTargetsBinding` now decodes `dist/prod/targets.json` against a schema rather than casting it. A file that is valid JSON but the wrong shape, such as `{}`, now reads as no binding (`null`), as the function's contract states, instead of crashing publishability detection later. Closes #575 [#825][#825]

### Refactoring

- The `Lint` namespace's `Command` utility now runs on the @effected kit's synchronous facades, `detectPackageManagerSync` and `ToolDiscoverySync`, instead of a hand-rolled copy, so lint-staged handlers and the kit share one set of tool-discovery rules. Its public API is unchanged, and tools still resolve global-first. Closes #471

- Behavior differences to be aware of:

- Package-manager detection now follows the kit's order: `devEngines`, then `packageManager`, then the lockfile and workspace markers. It falls back to `npm` when nothing is found.

- `getExecPrefix("npm")` now returns `["npx", "--no", "--"]`, with a trailing `--`.

- `isAvailable` probes the tool directly, with no shell, instead of running `command -v`.

- `Command.exec` and `Command.execSilent` are deprecated and will be removed in a future major. [#825][#825]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/package-json | dependency | updated | ^0.25.2 | ^0.26.0 |
| @effected/walker | dependency | updated | ^0.20.0 | ^0.20.1 |
| @savvy-web/silk-core | dependency | updated | 0.5.1 | 0.5.2 |
| @effected/commands | peerDependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/workspaces | peerDependency | updated | ^0.38.0 | ^0.39.0 |

[#825][#825]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#825]: https://github.com/savvy-web/systems/pull/825

## 10.0.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/markdown | dependency | updated | ^0.22.0 | ^0.23.0 |
| @effected/package-json | dependency | updated | ^0.25.1 | ^0.25.2 |
| @effected/walker | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/yaml | dependency | updated | ^0.25.0 | ^0.25.1 |

[#821][#821]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#821]: https://github.com/savvy-web/systems/pull/821

## 10.0.0

### Breaking Changes

- The changesets transformer and linter now run on `@effected/markdown` instead of remark and unified (savvy-web/systems#804). The unified-plugin exports of the `Changesets` namespace no longer exist, and `DependencyTable` now works with the kit's `Table` class.

#### Removed exports

- These `Changesets` namespace exports are deleted:

- `AggregateDependencyTablesPlugin`, `ContributorFootnotesPlugin`, `DeduplicateItemsPlugin`, `IssueLinkRefsPlugin`, `MaintenanceNotePlugin`, `MergeSectionsPlugin`, `NormalizeFormatPlugin` and `ReorderSectionsPlugin`

- `SilkChangesetPreset` and `SilkChangesetTransformPreset`

- `ContentStructureRule`, `DependencyTableFormatRule`, `HeadingHierarchyRule`, `RequiredSectionsRule` and `UncategorizedContentRule`

- Migration: use `ChangelogTransformer` and `ChangesetLinter`, which keep their signatures and produce the same output, with one exception: CSH003 (`changeset-content-structure`) no longer reports an empty `##` section nested inside a blockquote or list item. That matches the markdownlint rule, which only checks top-level sections. Code that composed the plugins or presets into its own unified pipeline must call these two instead.

#### DependencyTable types

- `DependencyTable.parse` and `DependencyTable.serialize` now take and return the `Table` class from `@effected/markdown`. Consumers that construct a table import `Table` from `@effected/markdown`.

### Bug Fixes

- `ChangelogTransformer` keeps every item under its own heading when duplicate sections interleave (Features, Bug Fixes, Features, Bug Fixes); the previous merge pass misordered the second group's items and could remove unrelated nodes
- `ChangelogTransformer` drops an empty section whose only follower is an issue reference definition instead of keeping the empty heading

### Refactoring

- The changesets transformer and linter run on `@effected/markdown`, and the `remark` and `unified` dependencies are removed
- Output is byte-identical to the previous implementation on the existing changelog corpus [#815][#815]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| mdast-util-to-string | dependency | removed | ^4.0.0 | — |
| remark-gfm | dependency | removed | ^4.0.1 | — |
| remark-parse | dependency | removed | ^11.0.0 | — |
| remark-stringify | dependency | removed | ^11.0.0 | — |
| unified | dependency | removed | ^11.0.5 | — |
| unified-lint-rule | dependency | removed | ^3.0.1 | — |
| unist-util-visit | dependency | removed | ^5.1.0 | — |
| @effected/jsonc | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/markdown | dependency | updated | ^0.20.0 | ^0.22.0 |
| @effected/package-json | dependency | updated | ^0.24.1 | ^0.25.1 |
| @effected/toml | dependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/yaml | dependency | updated | ^0.23.0 | ^0.25.0 |
| @savvy-web/silk-core | dependency | updated | 0.5.0 | 0.5.1 |
| @effected/git | peerDependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/workspaces | peerDependency | updated | ^0.36.0 | ^0.38.0 |

[#815][#815]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#815]: https://github.com/savvy-web/systems/pull/815

## 9.6.0

### Features

#### Per-target release filter

- `RawTargetObject` and `TargetBinding` gain `releases` (`"all" | "stable" | "prerelease"`) and `provenance` (boolean). A `targets.json` from an older bundler, which writes no `releases`, takes the filter declared on `publishConfig.targets`, so upgrading the publisher first never widens it. A `provenance` declared on a binding or target object now overrides the registry-derived default in `SilkPublishability.detect`, with the same fallback to `publishConfig.targets` when the binding predates the field.

- New `SilkPublishability` statics:

- `resolveReleaseTargets(pkg, version)` — every resolved publish target judged against a specific version, each with its target key, `releases` channel, whether it `receives` the version, and the dist-tag. A filtered target is returned with `receives: false`, not dropped; no `receives: true` entry means the version publishes nowhere, which is not an error. A declared `releases` that is not a known channel fails with `ReleaseChannelError` instead of being defaulted.

- `distTagFor(version)` — `latest` for a final version, otherwise the first prerelease identifier, or `next` when that identifier is empty, is `latest`, or would parse as a SemVer range (`0`, `x`, `v2`), which npm refuses as a dist-tag; a prerelease never takes `latest`

- `isPrerelease(version)`

- `receives(releases, version)`

- New exported types: `ReleaseChannel` and `ReleaseTarget`. `ReleaseChannelError` is re-exported from `@savvy-web/silk-core`.

- The filter deliberately runs outside `PublishabilityDetector`, so a package whose only target skips a given version still counts as publishable for the kit's `VersioningStrategy`. [#809][#809]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/glob | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/jsonc | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/markdown | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/package-json | dependency | updated | ^0.23.0 | ^0.24.1 |
| @effected/toml | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/walker | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/yaml | dependency | updated | ^0.22.0 | ^0.23.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.14 | 0.5.0 |
| @effected/commands | peerDependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/git | peerDependency | updated | ^0.23.0 | ^0.24.0 |
| @effected/templates | peerDependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/workspaces | peerDependency | updated | ^0.35.0 | ^0.36.0 |

[#809][#809]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#809]: https://github.com/savvy-web/systems/pull/809

## 9.5.5

### Refactoring

- Changelog rendering now parses and transforms Markdown with `@effected/markdown` instead of remark/unified. Generated changelog output is unchanged. [#805][#805]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| mdast-util-heading-range | dependency | removed | ^4.0.0 | — |
| @effected/markdown | dependency | updated | ^0.18.0 | ^0.19.0 |

[#805][#805]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#805]: https://github.com/savvy-web/systems/pull/805

## 9.5.4

### Bug Fixes

- The `pnpm-workspace.yaml` formatter (the lint-staged handler and `savvy lint fmt pnpm-workspace`) no longer hoists the `packages` key to the top. It now sorts `packages` alphabetically with every other top-level key, so existing files have `packages` moved into sorted position the next time they are formatted. [#797][#797]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/glob | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/jsonc | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/markdown | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/package-json | dependency | updated | ^0.22.0 | ^0.23.0 |
| @effected/toml | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/walker | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/yaml | dependency | updated | ^0.21.0 | ^0.22.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.13 | 0.4.14 |
| @effected/commands | peerDependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/git | peerDependency | updated | ^0.22.0 | ^0.23.0 |
| @effected/templates | peerDependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/workspaces | peerDependency | updated | ^0.34.0 | ^0.35.0 |

[#797][#797]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#797]: https://github.com/savvy-web/systems/pull/797

## 9.5.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/glob | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/jsonc | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/markdown | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/package-json | dependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/toml | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/walker | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/yaml | dependency | updated | ^0.20.0 | ^0.21.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.12 | 0.4.13 |
| @effected/commands | peerDependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/git | peerDependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/templates | peerDependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/workspaces | peerDependency | updated | ^0.33.0 | ^0.34.0 |

[#791][#791]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#791]: https://github.com/savvy-web/systems/pull/791

## 9.5.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.4.11 | 0.4.12 |

## 9.5.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/glob | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/jsonc | dependency | updated | ^0.15.1 | ^0.16.0 |
| @effected/markdown | dependency | updated | ^0.15.1 | ^0.16.0 |
| @effected/package-json | dependency | updated | ^0.20.1 | ^0.21.0 |
| @effected/toml | dependency | updated | ^0.11.1 | ^0.12.0 |
| @effected/walker | dependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/yaml | dependency | updated | ^0.19.1 | ^0.20.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.10 | 0.4.11 |
| @effected/commands | peerDependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/git | peerDependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/templates | peerDependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/workspaces | peerDependency | updated | ^0.32.0 | ^0.33.0 |

[#783][#783]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#783]: https://github.com/savvy-web/systems/pull/783

## 9.5.0

### Features

- `Commitlint.resolveIssuesCachePath()` resolves the open-issues cache path from `CLAUDE_PROJECT_DIR`, then the git repository root, then the working directory. Both `savvy commit hook` readers use it. [#763][#763]

### Bug Fixes

- The commitlint open-issues cache no longer lands under whichever subdirectory a hook ran from. When `CLAUDE_PROJECT_DIR` is unset, the cache path now resolves to the git repository root instead of the working directory, so a run from `packages/<pkg>` reuses the root `.claude/cache/issues.json` instead of leaving an untracked copy beside the package.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/package-json | dependency | updated | ^0.20.0 | ^0.20.1 |
| @savvy-web/silk-core | dependency | updated | 0.4.10 | 0.4.10 |

[#764][#764]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) and [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#763]: https://github.com/savvy-web/systems/pull/763

[#764]: https://github.com/savvy-web/systems/pull/764

## 9.4.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/jsonc | dependency | updated | ^0.15.0 | ^0.15.1 |
| @effected/markdown | dependency | updated | ^0.15.0 | ^0.15.1 |
| @effected/toml | dependency | updated | ^0.11.0 | ^0.11.1 |
| @effected/yaml | dependency | updated | ^0.19.0 | ^0.19.1 |
| @savvy-web/silk-core | dependency | updated | 0.4.9 | 0.4.10 |
| shell-quote | dependency | updated | ^1.11.0 | ^1.12.0 |
| @effected/workspaces | peerDependency | updated | ^0.31.0 | ^0.32.0 |

[#746][#746]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#746]: https://github.com/savvy-web/systems/pull/746

## 9.4.0

### Features

- `Changesets.DepsRegen.execute` and `Changesets.ReleasePlanner.apply` accept an optional `onStep` callback that reports each completed write as it lands, so a caller can show partial progress when a run fails partway.

```ts
yield* regen.execute(plan, {
  onStep: (step) => Effect.logInfo(`${step._tag} ${step.file}`),
})
```

- `execute` reports `RegenStep.Written` after each changeset write and `RegenStep.Deleted` after each successful stale-changeset delete.

- `apply` reports `ApplyStep.EngineApplied` once versions, CHANGELOGs and changeset deletions are done, then `ApplyStep.VersionFilesUpdated` when any version file changed. A dry run reports nothing.

- New exported types: `RegenStep`, `DepsRegenExecuteOptions`, `ApplyStep`, `ApplyOptions`, `AppliedReleaseEntry`, `VersionFileUpdateRecord`. Callers that pass no `onStep` are unchanged.

- `savvy changeset deps regen` and `savvy changeset version` now print each completed step as it happens. `deps regen` lists each written and deleted changeset on its own line and ends with `Wrote N fresh and deleted M pure dependency changeset(s)`. `--json` and `--dry-run` output are unchanged. [#736][#736]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.6.0 | ^0.7.0 |
| @effected/glob | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/jsonc | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/markdown | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/package-json | dependency | updated | ^0.19.1 | ^0.20.0 |
| @effected/toml | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/walker | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/yaml | dependency | updated | ^0.18.0 | ^0.19.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.8 | 0.4.9 |
| @effected/commands | peerDependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/git | peerDependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/templates | peerDependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/workspaces | peerDependency | updated | ^0.30.0 | ^0.31.0 |
| effect | peerDependency | updated | 4.0.0-rc.118 | ^4.0.0 |

[#736][#736]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#736]: https://github.com/savvy-web/systems/pull/736

## 9.3.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.4.8 | 0.4.8 |
| shell-quote | dependency | updated | ^1.10.0 | ^1.11.0 |

[#732][#732]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#732]: https://github.com/savvy-web/systems/pull/732

## 9.3.0

### Breaking Changes

#### DepsRegen.layer Requires Catalogs and Lockfile Services

- `DepsRegen.layer` now requires `WorkspaceCatalogs` and `LockfileReader`, which it refreshes before each plan. They must be the same instances the provided `WorkspaceSnapshots` reads. `DepsRegenDefault` and `makeDepsRegenDefault` already provide both, so only a hand-composed `DepsRegen.layer` graph needs to add them. [#725][#725]

### Features

#### Grep-Visible Text Lint

- `Lint.TextFiles` fails any source or text file that grep and ripgrep would silently skip as binary: a file containing a NUL byte anywhere, or bytes that are not valid UTF-8. Each finding carries the path, the reason, and the line, column and byte offset of the first offending byte. A literal NUL is fixed mechanically by writing the `\0` escape instead.

- The lint-staged handler runs `savvy lint text --staged` over the matching files, reading each file's staged copy from the git index so the check sees exactly what is committed and cannot race a concurrent formatter. It is on by default in `Preset.silk()`, `Preset.standard()` and `createConfig`, off in `Preset.minimal()`, and can be disabled with `textFiles: false`. [#725][#725]

### Bug Fixes

#### Dependency Regen Stays Fresh in Long-Lived Hosts

- `DepsRegen.plan` now refreshes the memoized lockfile and catalog assembly before snapshotting the working tree, so a long-lived host such as the savvy-mcp server sees the tree as it is on each call. Previously the first call's catalogs and config-dependency replays were reused for the process lifetime: after a branch switch that changed a config dependency the plan failed with `HookReplayError`, and catalog or lockfile edits silently produced an empty diff. Explicit `from` and `to` refs are now resolved to a commit before lookup, so a moving branch name is no longer frozen at the first commit seen. `BranchAnalyzer` and `ReleasePlanner.apply` refresh workspace discovery per call for the same reason.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/walker | dependency | updated | ^0.13.0 | ^0.14.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.8 | 0.4.8 |
| @effected/git | peerDependency | updated | ^0.18.0 | ^0.19.0 |

[#727][#727]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) and [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#725]: https://github.com/savvy-web/systems/pull/725

[#727]: https://github.com/savvy-web/systems/pull/727

## 9.2.2

### Bug Fixes

- `VersionOrEmptySchema`, `CommitHashSchema`, `UsernameSchema`, `RepoSchema`, `JsonPathSchema` and `RepoName` keep their regex as `pattern` when converted with `Schema.toJsonSchemaDocument`. Since effect `4.0.0-rc.118`, a `Schema.isPattern` check only exports its pattern when the RegExp carries the `u` flag; without it the exported JSON Schema silently accepted any string. The regexes now carry `u`, and decoding accepts exactly the same strings as before. [#718][#718]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/package-json | dependency | updated | ^0.19.0 | ^0.19.1 |
| @savvy-web/silk-core | dependency | updated | 0.4.8 | 0.4.8 |

[#718][#718]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#718]: https://github.com/savvy-web/systems/pull/718

## 9.2.1

### Bug Fixes

- Dependency-table cells generated by `serializeDependencyTable` (and the `DepsRegen` changeset flow) no longer backslash-escape characters that don't need it in a table cell — `~0.2.1`, `some_pkg`, and `_private` now render literally instead of as `\~0.2.1`, `some\_pkg`, `\_private`. A literal `|` inside a cell is still escaped, since that character is structurally significant in a Markdown table row.
- Existing changesets written with the old escaped spelling still parse and lint identically; re-serializing one normalizes it to the new literal spelling. No exported API changed — this only affects the bytes written into generated dependency tables. Builds on `@effected/markdown` 0.13.0's literal text emission (spencerbeggs/effected#489). [#711][#711]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/glob | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/jsonc | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/markdown | dependency | updated | ^0.12.1 | ^0.14.0 |
| @effected/package-json | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/toml | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/walker | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/yaml | dependency | updated | ^0.17.0 | ^0.18.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.7 | 0.4.8 |
| @effected/commands | peerDependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/git | peerDependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/templates | peerDependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/workspaces | peerDependency | updated | ^0.28.0 | ^0.30.0 |
| effect | peerDependency | updated | 4.0.0-rc.117 | 4.0.0-rc.118 |

[#711][#711]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#711]: https://github.com/savvy-web/systems/pull/711

## 9.2.0

### Features

#### `ReleasePlanner` snapshot releases

- `ReleasePlanner.apply` and `.preview` accept a new `snapshot` option, giving `changeset version --snapshot` parity for callers driving the release engine programmatically:

```ts
const planner = yield* ReleasePlanner;
yield* planner.apply(root, {
	snapshot: {
		tag: "next",
		useCalculatedVersion: true,
		prereleaseTemplate: "{tag}-{commit}",
		commit: "abc1234"
	}
});
```

- `tag` — like the bare `changeset version --snapshot <tag>` argument; omit it or pass `""` for the bare `--snapshot` flag

- `useCalculatedVersion` / `prereleaseTemplate` — per-call overrides of the matching `config.snapshot` settings

- `commit` — value substituted for `{commit}`/`{commit-short}` prerelease-template placeholders (this service does not shell out to git to compute one)

- Setting `snapshot` fails typed with `ReleasePlanError` when the workspace is in `pre` mode (snapshot releases are refused there, matching the CLI) or when the resolved `prereleaseTemplate` references a placeholder with no value.

- Also exports the new `Changesets.SnapshotOptions` type describing this option's shape. [#703][#703]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/package-json | dependency | updated | ^0.17.0 | ^0.18.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.6 | 0.4.7 |
| @effected/workspaces | peerDependency | updated | ^0.27.0 | ^0.28.0 |
| @changesets/assemble-release-plan | dependency | added | — | ^7.0.0 |
| @changesets/pre | dependency | added | — | ^3.0.0 |
| @changesets/read | dependency | added | — | ^1.0.1 |

[#703][#703]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#703]: https://github.com/savvy-web/systems/pull/703

## 9.1.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.4.5 | 0.4.6 |
| @effected/workspaces | peerDependency | updated | ^0.26.0 | ^0.27.0 |

[#701][#701]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#701]: https://github.com/savvy-web/systems/pull/701

## 9.1.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/markdown | dependency | updated | ^0.12.0 | ^0.12.1 |
| @savvy-web/silk-core | dependency | updated | 0.4.4 | 0.4.5 |
| @effected/workspaces | peerDependency | updated | ^0.25.0 | ^0.26.0 |

[#694][#694]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#694]: https://github.com/savvy-web/systems/pull/694

## 9.1.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.4.0 | ^0.5.0 |
| @effected/glob | dependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/jsonc | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/markdown | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/package-json | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/toml | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/walker | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/yaml | dependency | updated | ^0.16.0 | ^0.17.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.3 | 0.4.4 |
| @effected/commands | peerDependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/git | peerDependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/templates | peerDependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/workspaces | peerDependency | updated | ^0.24.0 | ^0.25.0 |
| effect | peerDependency | updated | 4.0.0-rc.116 | 4.0.0-rc.117 |

[#689][#689]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#689]: https://github.com/savvy-web/systems/pull/689

## 9.1.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/walker | dependency | updated | ^0.10.0 | ^0.11.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.3 | 0.4.3 |

[#685][#685]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#685]: https://github.com/savvy-web/systems/pull/685

## 9.1.0

### Features

#### Stable filenames for dependency changesets

- `DepsRegen` writes each package's pure-dependency changeset to a stable, package-derived filename — `<scope>-<name>-deps.md` for scoped packages (`savvy-web-cli-deps.md`), `<name>-deps.md` otherwise — instead of a random `<adjective>-<noun>-<verb>` slug. A re-run overwrites the same file in place, so a no-op regen produces no file churn; a legacy random-named pure-dependency changeset for the same package is deleted on the first regen that rewrites it. The stable path is written only when it is free — absent, or this branch's own pure-dependency changeset for that package; a file present at the merge base (an earlier, unreleased regen for the same package), a prose or mixed changeset, or another package's file at that path is never overwritten and the write goes to the first free `…-deps-2.md` sibling instead. Detection still classifies by content, so hand-written pure-dependency changesets under other names keep working.

#### Guard against unreplayed config-dependency hooks

- `DepsRegen.plan()` fails with the new typed `HookReplayError` when a ref's `pnpm-workspace.yaml` declares `configDependencies` that its workspace snapshot did not replay. Catalogs injected only by a config-dependency hook (`catalog:*:peers`) leave no lockfile trace, so a non-replaying graph previously diffed them as unchanged and silently dropped every `peerDependency` row across a config-dependency bump. With `@effected/workspaces` 0.24.0 replaying each ref's declared hook version from the local pnpm store, those rows now appear; the guard makes any regression loud.

### Bug Fixes

- Dependency changesets generated across a config-dependency bump no longer omit `peerDependency` rows resolved through hook-injected catalogs. [#681][#681]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.4.2 | 0.4.3 |
| @effected/workspaces | peerDependency | updated | ^0.23.0 | ^0.24.0 |

[#681][#681]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#681]: https://github.com/savvy-web/systems/pull/681

## 9.0.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.3.1 | ^0.4.0 |
| @effected/glob | dependency | updated | ^0.6.1 | ^0.7.0 |
| @effected/jsonc | dependency | updated | ^0.11.1 | ^0.12.0 |
| @effected/markdown | dependency | updated | ^0.10.1 | ^0.11.0 |
| @effected/package-json | dependency | updated | ^0.15.1 | ^0.16.0 |
| @effected/toml | dependency | updated | ^0.7.1 | ^0.8.0 |
| @effected/walker | dependency | updated | ^0.9.1 | ^0.10.0 |
| @effected/yaml | dependency | updated | ^0.15.2 | ^0.16.0 |
| @savvy-web/silk-core | dependency | updated | 0.4.1 | 0.4.2 |
| @effected/commands | peerDependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/git | peerDependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/templates | peerDependency | updated | ^0.6.0 | ^0.7.0 |
| @effected/workspaces | peerDependency | updated | ^0.22.0 | ^0.23.0 |
| effect | peerDependency | updated | 4.0.0-rc.115 | 4.0.0-rc.116 |

[#672][#672]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#672]: https://github.com/savvy-web/systems/pull/672

## 9.0.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.3.0 | ^0.3.1 |
| @effected/glob | dependency | updated | ^0.6.0 | ^0.6.1 |
| @effected/jsonc | dependency | updated | ^0.11.0 | ^0.11.1 |
| @effected/markdown | dependency | updated | ^0.10.0 | ^0.10.1 |
| @effected/package-json | dependency | updated | ^0.15.0 | ^0.15.1 |
| @effected/toml | dependency | updated | ^0.7.0 | ^0.7.1 |
| @effected/walker | dependency | updated | ^0.9.0 | ^0.9.1 |
| @effected/yaml | dependency | updated | ^0.15.1 | ^0.15.2 |
| @savvy-web/silk-core | dependency | updated | 0.4.0 | 0.4.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 9.0.0

### Breaking Changes

- `@effected/templates` is now a required peer dependency. silk-effects re-exports silk-core's `SavvySections`/`SavvyOkfSection`/`SavvyInstallSection` schemas, which build on `@effected/templates`' nominal `Section`, `CommentStyle`, and `SectionId` classes, and silk-effects also imports the package directly — so it forwards the peer silk-core now declares.

- If your project installs `@savvy-web/silk-effects` directly and previously relied on `@effected/templates` arriving transitively, add it explicitly:

```bash
pnpm add @effected/templates
```

- The peer ranges for `@effected/commands`, `@effected/git`, `@effected/templates`, `@effected/workspaces`, and `effect` also widened to accept any compatible minor release rather than only the current patch.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.3.1 | 0.4.0 |
| @effected/commands | peerDependency | updated | ^0.7.1 | ^0.7.0 |
| @effected/git | peerDependency | updated | ^0.15.1 | ^0.15.0 |
| @effected/templates | peerDependency | added | — | ^0.6.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 8.2.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.3.0 | 0.3.1 |

### Maintenance

- Republished with no source change; the suite is now uniformly ESM-only. [#664][#664]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#664]: https://github.com/savvy-web/systems/pull/664

## 8.2.0

### Bug Fixes

- Force releasing all packages to fix pnpm v12 flakiness.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.2.0 | 0.3.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 8.1.0

### Features

- Re-exports `SavvyOkfSection`, `savvyOkfSync`, and `savvyOkfBlock` from `@savvy-web/silk-core` — the `pre-commit` block that runs `okfit sync --staged` over an `okf/` knowledge bundle
- The commitlint `plan-leakage` rule now also flags commit bodies that cite an `okf/` path, alongside the existing `.claude/plans/` and `.claude/design/` checks [#659][#659]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.1.3 | 0.2.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#659]: https://github.com/savvy-web/systems/pull/659

## 8.0.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @changesets/apply-release-plan | dependency | updated | ^8.1.0 | ^8.1.1 |
| @changesets/config | dependency | updated | ^4.0.0 | ^4.0.1 |
| @changesets/get-release-plan | dependency | updated | ^5.0.1 | ^5.0.2 |
| @savvy-web/silk-core | dependency | updated | 0.1.3 | 0.1.3 |

[#654][#654]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#654]: https://github.com/savvy-web/systems/pull/654

## 8.0.4

### Bug Fixes

- Force bumping all public packages due to npm flakiness in releasing tooling. [#651][#651]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.1.2 | 0.1.3 |

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#651]: https://github.com/savvy-web/systems/pull/651

## 8.0.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | peerDependency | updated | ^0.7.0 | ^0.7.1 |

[#649][#649]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#649]: https://github.com/savvy-web/systems/pull/649

## 8.0.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | updated | 0.1.1 | 0.1.2 |
| @effected/workspaces | peerDependency | updated | ^0.21.1 | ^0.22.0 |

[#647][#647]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#647]: https://github.com/savvy-web/systems/pull/647

## 8.0.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/walker | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/yaml | dependency | updated | ^0.15.0 | ^0.15.1 |
| @savvy-web/silk-core | dependency | updated | 0.1.0 | 0.1.1 |
| @effected/git | peerDependency | updated | ^0.15.0 | ^0.15.1 |
| @effected/workspaces | peerDependency | updated | ^0.21.0 | ^0.21.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 8.0.0

### Breaking Changes

#### `ConfigDiscovery` and `BiomeSchemaSync` require an explicit `cwd`

- Engine code no longer reads `process.cwd()`. `ConfigDiscovery.find`/`findAll` and `BiomeSchemaSync.sync`/`check` now take a required `{ cwd }` option — the front end that owns the process supplies it.

```ts
// before
const location = yield* discovery.find("biome.json");
const result = yield* syncer.sync("^1.9.3");

// after
const location = yield* discovery.find("biome.json", { cwd: "/path/to/repo" });
const result = yield* syncer.sync("^1.9.3", { cwd: "/path/to/repo" });
```

#### `Changesets.changelogFunctions` no longer sniffs the environment

- The changelog engine used to decide how to emit warnings by reading `VITEST` and `GITHUB_ACTIONS` from `process.env`. It no longer reads the environment at all: `changelogFunctions` always warns to stderr. A host that runs under GitHub Actions or a test runner builds its own functions with the new factory and passes the mode explicitly:

```ts
import { Changesets } from "@savvy-web/silk-effects";

const logMode = process.env.GITHUB_ACTIONS === "true" ? "github" : "stderr";
export default Changesets.makeChangelogFunctions({ logMode });
```

- `@savvy-web/changelog` and `@savvy-web/silk`'s `./changesets/changelog` shim already do this, so `.changeset/config.json` users see no difference.

### Features

#### Changelog warning mode as a `Context.Reference`

- `Changesets.ChangesetLogMode` — a `Context.Reference<ChangesetLogModeValue>` (default `"stderr"`) that selects how changelog warnings are emitted; provide `"github"` for `::warning::` annotations or `"silent"` to discard them
- `Changesets.ChangesetLogModeValue` — `"silent" | "github" | "stderr"`
- `Changesets.makeChangelogFunctions(options?)` and `MakeChangelogFunctionsOptions` — build a `ChangelogFunctions` object bound to a `logMode`
- `Changelog.formatReleaseLine` and `Changelog.formatDependencyReleaseLine` accept an optional trailing `logMode` argument

#### Domain core split into `@savvy-web/silk-core`

- The errors, schemas, `PrBody` contract and `trimTrailingSlashes` now live in the new `@savvy-web/silk-core` package. `@savvy-web/silk-effects` depends on it and re-exports every one of those names, so no import changes are required. [#638][#638]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-core | dependency | added | — | 0.1.0 |

[#638][#638]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#638]: https://github.com/savvy-web/systems/pull/638

## 7.5.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github-references | dependency | updated | ^0.2.0 | ^0.3.0 |
| @effected/glob | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/jsonc | dependency | updated | ^0.9.0 | ^0.11.0 |
| @effected/markdown | dependency | updated | ^0.9.1 | ^0.10.0 |
| @effected/package-json | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/templates | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/walker | dependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/yaml | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/commands | peerDependency | updated | ^0.6.1 | ^0.7.0 |
| @effected/git | peerDependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/workspaces | peerDependency | updated | ^0.20.3 | ^0.21.0 |
| effect | peerDependency | updated | 4.0.0-rc.112 | 4.0.0-rc.115 |
| @effected/toml | dependency | added | — | ^0.7.0 |

[#634][#634]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#634]: https://github.com/savvy-web/systems/pull/634

## 7.5.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | peerDependency | updated | ^0.6.0 | ^0.6.1 |
| @effected/workspaces | peerDependency | updated | ^0.20.0 | ^0.20.3 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 7.5.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/markdown | dependency | updated | ^0.9.0 | ^0.9.1 |
| @effected/walker | dependency | updated | ^0.6.0 | ^0.7.0 |
| @effected/yaml | dependency | updated | ^0.13.0 | ^0.14.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 7.5.0

### Features

#### Dependency auto-install shell block

- Adds `savvyInstallDeps(hook)` and `savvyInstallBlock(hook)`, a shell block for savvy-managed husky hooks that brings `node_modules` back in line after a branch switch or a pull — so a batch of repos pulled to align dependencies doesn't each need a manual install.

```ts
import { savvyInstallBlock } from "@savvy-web/silk-effects";

const section = savvyInstallBlock("post-checkout"); // or "post-merge"
```

- It detects the package manager from `packageManager` in `package.json`, falling back to a lockfile ladder (pnpm, yarn, bun, npm), then runs `<pm> install --ignore-scripts` — or `--mode=skip-build` for Yarn Berry, which dropped that flag.

- Four guards keep it a silent no-op outside real dependency events:

- CI, where the runtime action already owns installation

- `SAVVY_SKIP_INSTALL`, an escape hatch for a bisect or scripted sweep

- on `post-checkout`, a branch-flag of `0` (a file checkout, not a move between commits)

- a diff gate — it only runs when a manifest or lockfile actually changed across the move, so an ordinary branch switch costs nothing (a missing `node_modules` overrides this gate)

- The install's exit status is swallowed so a failed install never looks like a failed checkout.

- Lifecycle scripts are skipped by default and re-enabled only by the LOCAL git config key `savvy.installLifecycleScripts`. A workspace publishing through built link directories (`publishConfig.directory` with `linkDirectory: true`) needs them — its own workspace links resolve through directories a `prepare` script produces — and `savvy init` now says so and prints the command, leaving the decision to the person who owns the checkout.

- The decision deliberately does not read the checked-out tree, which failed in both directions at once. A branch that merely declared the shape could have turned lifecycle scripts back on just by being checked out, making `git checkout` of an untrusted revision a code-execution path; and the `jq` such a scan needs is absent on stock macOS and Ubuntu, where the missing answer silently skipped scripts in precisely the repos that cannot survive it. `.git/config` is neither checked out nor parsed with `jq`.

- `packageManager` is likewise attacker-controlled input, so the parsed name is checked against `npm`, `pnpm`, `yarn` and `bun` before anything runs — `command -v` proves a binary exists, not that it is a package manager.

- Also adds `publishesBuiltLinkDirectory` and `LIFECYCLE_SCRIPTS_CONFIG_KEY` for consumers that want to detect the shape or name the key themselves.

- A fresh clone is not covered, and cannot be: husky sets `core.hooksPath` from its own `prepare` script, so until the first manual install runs there is no hook installed to fire.

### Bug Fixes

- `MaintenanceNotePlugin` now inserts its `### Maintenance` note into a version block whose only content is the `No changes in this release.` placeholder that `@changesets/apply-release-plan` (>= 8.1.0) added for an otherwise-empty release, splicing the note in place of the placeholder rather than leaving both — or, previously, neither — in the rendered changelog. Older engine versions left such a block structurally empty, which is still handled the same way, and the plugin remains idempotent once the note is present. [#610][#610]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @changesets/apply-release-plan | dependency | updated | ^8.0.0 | ^8.1.0 |
| @changesets/get-github-info | dependency | updated | ^1.0.0 | ^1.0.1 |
| @changesets/get-release-plan | dependency | updated | ^5.0.0 | ^5.0.1 |
| @effected/github-references | dependency | updated | ^0.1.0 | ^0.2.0 |
| @effected/glob | dependency | updated | ^0.4.0 | ^0.5.0 |
| @effected/jsonc | dependency | updated | ^0.8.1 | ^0.9.0 |
| @effected/markdown | dependency | updated | ^0.8.1 | ^0.9.0 |
| @effected/package-json | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/templates | dependency | updated | ^0.4.0 | ^0.5.0 |
| @effected/walker | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/yaml | dependency | updated | ^0.12.0 | ^0.13.0 |

[#612][#612]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) and [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#610]: https://github.com/savvy-web/systems/pull/610

[#612]: https://github.com/savvy-web/systems/pull/612

## 7.4.0

### Features

- Follows `@effected/workspaces` 0.19.0's retirement of the `missingVersion` discovery failure: a manifest with no `version` field is now a legally discovered workspace member instead of a discovery error, so the version-related shapes widened to admit it honestly rather than defaulting or filtering it out.

- `AnalyzedWorkspace.version.current` is now optional — a version-less package (a private monorepo root, or any private package with no declared `version`) discovers cleanly instead of failing

- `PublishablePackage.version` and `ResolvedPackageScope.version` are now `string | undefined` for the same reason

### Bug Fixes

- `AnalyzedWorkspace.toString()` renders just the package name when it has no version, instead of `name@undefined`
- `VersionFiles.processResolvedVersionFiles` now skips a scope whose manifest declares no version, leaving its `versionFiles` targets untouched rather than stamping them with a fabricated version [#605][#605]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/markdown | dependency | updated | ^0.8.0 | ^0.8.1 |

[#605][#605]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#605]: https://github.com/savvy-web/systems/pull/605

## 7.3.2

### Documentation

- Corrects the `RepoDrift` docstring to say five authorities, matching the `DriftKind` description and the reconciliation code

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 7.3.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/markdown | dependency | updated | ^0.7.0 | ^0.8.0 |

[#595][#595]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#595]: https://github.com/savvy-web/systems/pull/595

## 7.3.0

### Features

#### Package-manager toolchain drift check

- Adds `SavvyToolchainSection` and `savvyToolchainCheck()`, a new `SAVVY-TOOLCHAIN` managed hook section that warns when the running package manager's version has drifted off the repo's `devEngines.packageManager` pin.

- Warn-only — never blocks the hook and never installs anything

- Skipped under CI, where the runtime action installs the pin by construction

- Honours the `name` recorded in the pin rather than assuming pnpm

- Strips the `+sha512…` integrity tail before comparing, and skips inexact pins (ranges, wildcards)

- Self-contained: defines its own root/CI/pin lookups rather than depending on `SavvyBaseSection`, since its homes (`post-checkout`, `post-merge`) carry `SavvyHooksSection` but no `SavvyBaseSection` [#589][#589]

```ts
import { SavvyToolchainSection, savvyToolchainCheck } from "@savvy-web/silk-effects";

const section = SavvyToolchainSection.section(savvyToolchainCheck());
```

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#589]: https://github.com/savvy-web/systems/pull/589

## 7.2.0

### Features

- Export `CoexistingChangesetSchema`, `RegenDiffRowSchema`, `RegenPlanSchema`, and `RegenResultSchema` from `Changesets`, and derive the existing `CoexistingChangeset`, `RegenDiffRow`, `RegenPlan`, and `RegenResult` types from those schemas so deps-regen result contracts are schema-first runtime surfaces.
- Align `RegenPlanSchema` with `DepsRegen.plan()` output by accepting unresolved raw dependency specifier cells (`*`, `^1.2`, `latest`, etc.) in in-memory regen diff rows.

### Bug Fixes

- Tighten Biome schema URL handling so only an exact `biomejs.dev` hostname is considered managed.
- Update only the `$schema` field during Biome schema sync instead of replacing every matching URL string in the file. [#578][#578]

### Refactoring

- Mark `withChangelogModules` and `extractVersionBlock` as `@internal` test-only helpers while preserving their in-module exports and runtime behavior. [#581][#581]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#578]: https://github.com/savvy-web/systems/pull/578

[#581]: https://github.com/savvy-web/systems/pull/581

## 7.1.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/jsonc | dependency | updated | ^0.8.0 | ^0.8.1 |

[#572][#572]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#572]: https://github.com/savvy-web/systems/pull/572

## 7.1.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/package-json | dependency | updated | ^0.12.0 | ^0.13.0 |

[#565][#565]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#565]: https://github.com/savvy-web/systems/pull/565

## 7.1.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/jsonc | dependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/markdown | dependency | updated | ^0.6.3 | ^0.7.0 |
| @effected/package-json | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/yaml | dependency | updated | ^0.11.0 | ^0.12.0 |

[#552][#552]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#552]: https://github.com/savvy-web/systems/pull/552

## 7.1.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/package-json | dependency | updated | ^0.10.2 | ^0.11.0 |

[#550][#550]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#550]: https://github.com/savvy-web/systems/pull/550

## 7.1.0

### Features

- ### Rendered thanks section for contributors
  Changelog rendering now emits a `### Thanks` section at the end of each version block, aggregating contributor attributions instead of smushing them inline. A new `thanks` option controls it:
  ```typescript
  import { Changesets } from "@savvy-web/silk-effects";

  const options: Changesets.ChangesetOptions = {
    repo: "owner/repo",
    thanks: false, // strip attribution entirely; PR links are kept either way
  };
  ```
  `thanks` defaults to `true` and is plumbed through `.changeset/config.json`'s changelog options, `ChangelogTransformer`, and `ReleasePlanner`.
  ### Unified CSH005 dependency-section validation (#456, #457)
  The remark-lint rule and the markdownlint rule now share one dependency-section scanner. Prose written before or after a `## Dependencies` table is now accepted by both engines — previously markdownlint alone flagged it. Missing-table diagnostics now anchor at the `## Dependencies` heading in both engines. Rule docs (`CSH001`–`CSH005`) moved in-repo under `packages/silk-effects/docs/rules/`, replacing links to the archived `savvy-web/changesets` repo.
  ### Cross-seeded catalog resolution in dependency diffs (#539)
  `Changesets.DepsRegen`'s dependency diff now seeds each side of the diff with the other side's catalog declarations at lower precedence, via `@effected/workspaces`' `WorkspaceStateSnapshot.crossSeed`. Config-dependency-injected catalogs (e.g. `catalog:effected`) now resolve to their declared ranges instead of falling through to concrete lockfile versions, eliminating false `^` → exact rows in generated dependency tables. The service graph now composes `Workspaces.layerWithGitAndConfigDependenciesSubprocess`, so subprocess-replayed config-dependency catalog hooks work in bundled hosts (like `savvy-mcp`) that can't rely on an in-process dynamic `import()`.
  ### `runtime` and `packageManager` dependency-table types (#544)
  The dependency-table `Type` vocabulary gains `runtime` (language runtime bumps, e.g. node) and `packageManager` (the package manager's self-upgrade, e.g. pnpm). Both validate through CSH005 in both lint engines, survive table aggregation, and are classified release-neutral — the same bucket as `devDependency`.
  ### `coexisting` bucket on dependency regeneration (#279)
  `Changesets.DepsRegen.plan`/`execute` results now include a `coexisting` list: prose-only changesets that reference an in-scope package but aren't touched by the regeneration pass. A new `Changesets.parseChangesetPackages` helper extracts the package names declared in a changeset's frontmatter.
  ### Better unmapped-file attribution (#290, #487)
  `Changesets.ConfigInspector` now returns a machine-readable hint on files it can't attribute to a package — for example, a path that used to match a since-deleted `versionFiles`/`additionalScopes` entry, or a known template-mirror path. Discovered package paths are also re-rooted onto the per-call project directory, so inspection now works correctly from git worktrees, not just the primary checkout.
  ### Vanilla changelog renderer re-export (#413)
  `Changesets.vanillaChangelogFunctions` re-exports `@changesets/changelog-git` unmodified, for consumers (like `silk-release-action`) that need stock changesets rendering — plain summary lines, no sections, no attribution, no dependency tables — without declaring the dependency themselves.
  ```typescript
  import { Changesets } from "@savvy-web/silk-effects";

  const line = await Changesets.vanillaChangelogFunctions.getReleaseLine(
    { id: "x", summary: "Fix a thing", releases: [{ name: "pkg", type: "patch" }] },
    "patch",
    null,
  );
  ```
  ### Canonical markdown emission via `@effected/markdown`
  Changelog rendering now emits through `@effected/markdown`'s canonical stringifier (a documented stability commitment) instead of `remark-stringify`. Rendered output shifts accordingly: `-` bullets, compact table cells, and canonically escaped cell text (`\~`, `\_` — values round-trip unchanged through parsing). Language-less code fences stay fenced via an explicit emit policy.

### Bug Fixes

- Changelog rendering is now AST-native: `### Sub-headings` inside a changeset render as `#### Sub-headings` in the CHANGELOG instead of being demoted to bullets, and tables, code fences, and blockquotes pass through as blocks instead of getting bullet-wrapped
- Contributor attribution no longer lands inside a table cell, fixing duplicated or bulleted dependency tables in released notes
- `aggregate-dependency-tables` now unwraps legacy bullet-wrapped dependency tables and merges authored and synthesized tables into a single table per version, preserving surrounding non-table bullets in place
- Attribution lands on the deepest trailing bullet of a nested list, and list items emptied by attribution stripping no longer leave bare bullets behind
- All five CSH rules recognize setext headings in the markdownlint engine (parity with remark), and changeset classification ignores `## Dependencies` headings quoted inside fenced code blocks
- Harvesting an existing `### Thanks` section whose body is itself attribution-shaped no longer deletes the following sibling section
- Hand-authored `### Thanks` content (prose, plain-name lists, anything without an `@handle`) round-trips untouched through the transformer instead of being deleted; only pure attribution paragraphs are harvested into the merged credit
- `ConfigInspector.refreshIn` on a child directory now also clears the cached parent workspace root, matching its documented contract [#547][#547]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @changesets/changelog-git | dependency | added | — | ^1.0.0 |  |
  | @effected/markdown | dependency | added | — | ^0.6.3 |  |
  | @effected/workspaces | peerDependency | updated | ^0.17.0 | ^0.18.0 | [#547][#547] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#547]: https://github.com/savvy-web/systems/pull/547

## 7.0.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/yaml | dependency | updated | ^0.10.0 | ^0.11.0 |  |
  | @effected/workspaces | peerDependency | updated | 0.17.1 | 0.17.2 | [#542][#542] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#542]: https://github.com/savvy-web/systems/pull/542

## 7.0.0

### Breaking Changes

- ### `@effected/workspaces`, `@effected/git` and `@effected/commands` are now required peer dependencies
  These three are no longer installed for you. Declare them yourself, or your install will report an unmet peer.
  ```jsonc
  {
    "dependencies": {
      "@effected/commands": "catalog:effected",
      "@effected/git": "catalog:effected",
      "@effected/workspaces": "catalog:effected"
    }
  }
  ```
  If you consume the `@effected/pnpm-plugin-effect` config dependency at `0.6.0` or later, prefer the catalog
  references above so both sides of the peer relationship move together on a single config bump. Otherwise declare
  literal ranges — `@effected/commands@^0.5.0`, `@effected/git@^0.9.0`, `@effected/workspaces@^0.17.0`.

  **Why this is breaking on purpose.** Consuming this package both directly and transitively — through
  `@savvy-web/silk` to `cli`/`mcp` — used to put two copies of it in one tree whenever the direct pin drifted, and
  each copy dragged its own kit. Both were bundled into the resulting artifact. Nothing failed; the build stayed
  green and shipped two of everything.

  As peers, that skew becomes visible instead of silent. Two copies mean two distinct type identities, so a
  mismatched consumer fails at `tsc` with an unsatisfiable `Layer` — a service reading unprovided in a graph that
  visibly provides it — rather than installing clean and bundling both.

  **The stop is typecheck, not install.** With `autoInstallPeers: true` and `strictPeerDependencies` unset (pnpm's
  default), a conflicting peer range prints a warning and the install still exits 0. A repo whose CI only bundles,
  without a typecheck step, will not catch the skew. Turning this into an install-time failure means setting
  `strictPeerDependencies: true`, which is a behavior change for every consuming repo and belongs in its own
  change.

  Only these three moved. They are the packages whose services and types cross this package's public API boundary —
  `WorkspaceSnapshots` in `DepsRegen.layer`, `Git` in the service layers, `ToolDiscovery` in `TurboInspector`. The
  other seven `@effected/*` dependencies remain ordinary dependencies: a duplicate of a pure-function package costs
  bytes, not correctness.

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | :-- | :-- | :-- | :-- | :-- | --- |
  | @effected/commands | peerDependency | added | — | ^0.5.0 |  |
  | @effected/commands | dependency | removed | ^0.5.0 | — |  |
  | @effected/commands | devDependency | added | — | ^0.5.0 |  |
  | @effected/git | peerDependency | added | — | ^0.9.0 |  |
  | @effected/git | dependency | removed | ^0.9.0 | — |  |
  | @effected/git | devDependency | added | — | ^0.9.0 |  |
  | @effected/workspaces | peerDependency | added | — | ^0.17.0 |  |
  | @effected/workspaces | dependency | removed | ^0.17.0 | — |  |
  | @effected/workspaces | devDependency | added | — | ^0.17.1 | [#537][#537] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

* | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | removed | ^0.17.0 | — |  |
  | @effected/commands | peerDependency | added | — | 0.5.0 |  |
  | @effected/git | peerDependency | added | — | 0.9.0 |  |
  | @effected/workspaces | peerDependency | added | — | 0.17.1 | [#537][#537] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#537]: https://github.com/savvy-web/systems/pull/537

## 6.0.5

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.16.0 | ^0.17.0 | [#532][#532] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#532]: https://github.com/savvy-web/systems/pull/532

## 6.0.4

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.15.1 | ^0.16.0 | Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

## 6.0.3

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.15.0 | ^0.15.1 | [#525][#525] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#525]: https://github.com/savvy-web/systems/pull/525

## 6.0.2

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.14.2 | ^0.15.0 | [#522][#522] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#522]: https://github.com/savvy-web/systems/pull/522

## 6.0.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/package-json | dependency | updated | ^0.10.1 | ^0.10.2 |  |
  | @effected/workspaces | dependency | updated | ^0.14.1 | ^0.14.2 | [#513][#513] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#513]: https://github.com/savvy-web/systems/pull/513

## 6.0.0

### Breaking Changes

- ### `ClosingReferences.BARE_LINE_PATTERN` removed
  The regex static that matched a bare `Closes #123`-style line is no longer part of the public API. `ClosingReferences.parseBare(region)` remains — same signature, same return shape — and is now backed by `@effected/github-references`.

  If you were matching against `ClosingReferences.BARE_LINE_PATTERN` directly, call `parseBare` instead:
  ```typescript
  // before
  const ids = region
  	.split("\n")
  	.map((line) => ClosingReferences.BARE_LINE_PATTERN.exec(line.trim())?.[1])
  	.filter((id): id is string => id !== undefined)
  	.map(Number);

  // after
  const ids = ClosingReferences.parseBare(region);
  ```

### Features

- ### Closing-keyword grammar now covers all nine GitHub tenses everywhere it's checked
  The commitlint `closes-trailer` rule and the changelog's commit-message issue harvesting both now recognize every closing keyword GitHub itself links on — `close`/`closes`/`closed`, `fix`/`fixes`/`fixed`, `resolve`/`resolves`/`resolved` — not just the present-tense plural (`closes`/`fixes`/`resolves`) they previously required. `Fixed #3` now satisfies the commitlint rule and is harvested into the changelog the same as `Fixes #3`.

### Bug Fixes

- `closes-trailer` now matches strictly whole-line trailers — a closing keyword appearing mid-prose no longer satisfies the rule (previously a sentence containing "closes #3" anywhere could pass)
- Changelog issue harvesting requires a `#` before the issue number — a bare `closes: 123` is no longer picked up (this was accidental drift, not an intended format)
- Changelog issue harvesting now accumulates references across every matching line instead of only the first — a commit body with two separate `Closes #...` lines previously lost the second
- Changelog issue harvesting now fully parses one-line, multi-keyword lists like `Closes #123, Fixes #456`
- Changelog issue harvesting accepts `and`/Oxford-comma separators (`Closes #1, #2 and #3`) [#511][#511]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/package-json | dependency | updated | ^0.10.0 | ^0.10.1 |  |
  | @effected/workspaces | dependency | updated | ^0.14.0 | ^0.14.1 |  |
  | @effected/github-references | dependency | added | — | ^0.1.0 | [#511][#511] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#511]: https://github.com/savvy-web/systems/pull/511

## 5.9.3

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/templates | dependency | updated | ^0.3.0 | ^0.4.0 | [#509][#509] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#509]: https://github.com/savvy-web/systems/pull/509

## 5.9.2

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/commands | dependency | updated | ^0.4.0 | ^0.5.0 |  |
  | @effected/git | dependency | updated | ^0.8.0 | ^0.9.0 |  |
  | @effected/glob | dependency | updated | ^0.3.0 | ^0.4.0 |  |
  | @effected/jsonc | dependency | updated | ^0.6.0 | ^0.7.0 |  |
  | @effected/package-json | dependency | updated | ^0.9.0 | ^0.10.0 |  |
  | @effected/templates | dependency | updated | ^0.2.0 | ^0.3.0 |  |
  | @effected/walker | dependency | updated | ^0.4.0 | ^0.5.0 |  |
  | @effected/workspaces | dependency | updated | ^0.13.1 | ^0.14.0 |  |
  | @effected/yaml | dependency | updated | ^0.9.0 | ^0.10.0 |  |
  | effect | peerDependency | updated | 4.0.0-beta.107 | 4.0.0-rc.109 | [#502][#502] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#502]: https://github.com/savvy-web/systems/pull/502

## 5.9.1

### Refactoring

- Version-file I/O now runs through the Effect `FileSystem` service instead of
  `node:fs`. Behavior is unchanged: `ReleasePlanner.apply` still surfaces a
  version-file write failure as a typed `ReleasePlanError`, and the deprecated
  top-level `versionFiles[]` path still fails as a defect.
  - `VersionFiles` reads and writes through `FileSystem`, so its members are now
    Effects requiring `FileSystem.FileSystem` — an internal surface, not exported
    from the package root
  - Package-manifest parsing is fail-soft as before, including on malformed JSON [#498][#498]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.13.0 | ^0.13.1 |  |
  | @effected/yaml | dependency | updated | ^0.8.0 | ^0.9.0 | [#498][#498] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#498]: https://github.com/savvy-web/systems/pull/498

## 5.9.0

### Features

- ### ReposManager.deregister — clear a stale submodule registration
  New `deregister(root, section)` on `Repos.ReposManager`, closing the asymmetry where `ReposDrift` reported an orphaned `submodule.<section>.*` local-config section (left behind by a rename or an unvendoring) but no tool performed the remedy. The section argument is the registration name exactly as the drift report states it; the removal is one `Git.configRemoveSection` call.
  - Refuses, typed and before any mutation: a section outside `.repos/` (a host repo's own submodule registration is not this machinery's to clear), the canonical registration of a live manifest entry, and a live registration under a diverged name — identified by the same module-gitdir attribution the drift check uses, since that state's remedy is a re-vendor, not a deregister; a diverged twin whose entry is also canonically registered is a genuine orphan and IS removable, which is a crashed-rename recovery's own final step
  - Treats a missing manifest as empty, since a stale registration can outlive the manifest itself
  - Probes the config first — pinned to the repository-local config file, resolved through a linked worktree's gitdir indirection, so a global-only section fails typed instead of passing a merged-view probe and dying on the local-scoped removal — and the new `ReposDeregisterResult` reports the keys the removed section actually carried
  - Touches only the superproject's local config — no lockdown bracket, nothing staged, no commit message
  - The drift report's orphan remedy now names `savvy repos deregister` instead of a raw `git config --remove-section`

### Refactoring

- ### sync no longer flips the boundary marker around its initialize call
  `sync`'s initialize branch now passes `--checkout` to `git submodule update` — git's documented command-line override of the `submodule.<path>.update = none` boundary marker, exposed by `@effected/git` 0.8.0. The temporary flip of the marker to `checkout` and its restoring bracket are gone, removing two config writes per repo per sync and the crash window that could leave the marker neutralized. [#494][#494]

### Minor Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#494]: https://github.com/savvy-web/systems/pull/494

## 5.8.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/git | dependency | updated | ^0.7.0 | ^0.8.0 |  |
  | @effected/package-json | dependency | updated | ^0.8.0 | ^0.9.0 |  |
  | @effected/workspaces | dependency | updated | ^0.12.0 | ^0.13.0 | [#490][#490] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#490]: https://github.com/savvy-web/systems/pull/490

## 5.8.0

### Features

- ### PrBody namespace — the shared PR-body contract
  New `PrBody` namespace owning the `silk-release` marker contract dogfooded in `silk-release-action`, so independent writers of a managed PR description share one implementation. All operations are pure and total, and output is byte-compatible with the action's `pr-body.ts`, pinned by fixtures generated from the original implementation.
  - `Markers` — the frozen `silk-release` marker constants and the `proposed-squash-commit` fence language; the single source of truth for the marker grammar
  - `Region` — the generic marker-pair region grammar: `start`, `end`, `read`, `strip`, `upsert`
  - `ManagedPrBody` — `build`, `upsert`, `extractSummary`, `extractReferences`: the managed-body renderer with summary and reference carry-through and owned-id subtraction
  - `ClosingReferences` — one owner for the two closing-reference spellings: the comma-joined commitlint trailer and the bare one-per-line form GitHub's linker reads
  - `LinkedIssueRef` — the issue shape with `isClosed`, the case-insensitive closedness test that classifies REST `closed` and GraphQL `CLOSED` alike
  - `OwnedAttribute` — render and parse for the references marker's owned-ids attribute
  - `PrBodyDiagnostic` — advisory `scan` reporting unpaired or duplicated markers [#488][#488]

### Bug Fixes

- The lint-staged type-check handler now prefers `tsc` over `tsgo` when detecting a TypeScript compiler, so the pre-commit gate runs the same compiler as a repo's own `types:check` task. Previously, any repo with `@typescript/native-preview` anywhere in its dependency graph — even as a hoisted or transitive dep — silently got `tsgo` for its commit gate with no way to opt out.
  - `Lint.TypeScript.detectCompiler()` checks `tsc` first and falls back to `tsgo` [#477][#477]

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#477]: https://github.com/savvy-web/systems/pull/477

[#488]: https://github.com/savvy-web/systems/pull/488

## 5.7.2

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | :-- | :-- | :-- | :-- | :-- | --- |
  | @changesets/apply-release-plan | dependency | updated | ^8.0.0-next.9 | ^8.0.0 |  |
  | @changesets/config | dependency | updated | ^4.0.0-next.6 | ^4.0.0 |  |
  | @changesets/get-release-plan | dependency | updated | ^5.0.0-next.9 | ^5.0.0 | [#483][#483] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#483]: https://github.com/savvy-web/systems/pull/483

## 5.7.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @changesets/get-github-info | dependency | updated | ^1.0.0-next.4 | ^1.0.0 | [#472][#472] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

* | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.11.2 | ^0.12.0 | [#475][#475] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#472]: https://github.com/savvy-web/systems/pull/472

[#475]: https://github.com/savvy-web/systems/pull/475

## 5.7.0

### Features

- ### The YAML handler runs on `@effected/yaml` instead of Prettier and yaml-lint
  `Lint.Yaml` now formats and validates through `@effected/yaml`. Prettier and `yaml-lint` leave the dependency tree entirely. `Yaml.create()` with default options needs no change.

  What improves:
  - Comments and blank lines survive formatting. The Prettier path dropped them in several positions.
  - Every document of a multi-document stream is formatted, with `---` separators re-emitted, rather than the stream being truncated to its first document.
  - Validation covers the whole stream. A file whose second document is invalid is now rejected; the old path could not see past the first.
  - Formatting is idempotent — running it twice produces the same bytes as running it once.
  - The formatter no longer invents line wraps. A long `key: value` pair that Prettier split across two lines at `printWidth` is left on one.

  ### Formatting options are configured in code
  `YamlOptions` gains a `format` field taking `YamlFormattingOptions`:
  ```typescript
  import { YamlFormattingOptions } from "@effected/yaml";

  Yaml.create({
    format: YamlFormattingOptions.make({ indentSequences: false }),
  });
  ```
  The default is `quoteStyle: "double"` with `indentSequences: true`, matching the block-sequence indentation an ex-Prettier repository already has on disk. `quoteStyle` governs only scalars the stringifier creates — it never re-quotes scalars already present in a file.

### Refactoring

- ### `formatFile` and `validateFile` are synchronous
  The YAML engine is a pure, IO-free tier, so the `Promise` these returned was never doing anything asynchronous. Both are plain synchronous calls now, and the handler from `Yaml.create()` throws on invalid YAML rather than returning a rejected promise. Awaiting them still works; a caller using `.catch()` should switch to `try`/`catch`.
  ```typescript
  // Before
  await Yaml.formatFile(filepath);
  await Yaml.validateFile(filepath, schema);

  // After
  Yaml.formatFile(filepath);
  Yaml.validateFile(filepath);
  ```
  ### The `.yaml-lint.json` config tier is removed
  `Yaml.findConfig`, `Yaml.loadConfig`, `YamlOptions.config` and `validateFile`'s `schema` argument are gone. They read a `.yaml-lint.json` file that this toolchain never shipped or documented a location for, so the discovery always resolved to nothing and the schema was always undefined. `@effected/yaml` is a pure tier that loads nothing from disk; use the `format` option above instead.

  `formatFile` also used to resolve the calling repository's Prettier config before formatting. Nothing reads `.prettierrc` now. `printWidth` was the only option with visible effect, and dropping it is the "no invented wraps" improvement listed above. [#467][#467]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | prettier | dependency | removed | ^3.9.6 | — |  |
  | yaml-lint | dependency | removed | ^1.7.0 | — |  |
  | @effected/workspaces | dependency | updated | ^0.11.1 | ^0.11.2 |  |
  | @effected/yaml | dependency | updated | ^0.7.0 | ^0.8.0 | [#467][#467] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#467]: https://github.com/savvy-web/systems/pull/467

## 5.6.0

### Breaking Changes

- `ReposLockdown` now locks the vendored **worktree only**. The submodule's git metadata directory is no longer chmodded read-only.

  Locking the metadata directory made the vendored boundary enforce itself solely through an `EACCES` that named neither the directory nor a reason, and it broke ordinary git tooling. A plain `git pull` that moves a gitlink recurses by default and dies writing `FETCH_HEAD`, and any client that keeps per-gitdir state cannot function at all — GitKraken writes a `gk/` directory into every gitdir it manages, which no git setting governs.

  The worktree lock still blocks edits to vendored files and still blocks `git reset --hard`. It does not block `git checkout <other>` inside a vendored tree, verified against git 2.54, so the invariant weakens from "the pin cannot drift" to "a drifted pin is always detected and one command from repaired": git reports the submodule as out of sync, `ReposDrift` reports `checkoutDiverged`, and `restore` repairs it.

  `unlock` still walks the metadata directory even though `lock` no longer does. That asymmetry is the migration — every `withUnlocked` bracket frees a gitdir locked by a previous version and never re-locks it, so one `savvy repos sync` migrates an existing checkout.

  The deprecated `commit` alias on `RepoStatusEntry` is removed. Read `stagedCommit` instead. The alias carried one behavior nuance worth restating: a gitlink committed at `HEAD` but staged for removal read `null` through the alias, where the pre-triple `commit` field showed the committed oid.

### Features

- `ReposManager.sync` and `ReposManager.add` declare the vendored boundary to git instead of leaving a permission error to announce it, writing `submodule.<path>.update = none` and `fetch.recurseSubmodules = false` into the superproject's local config. `add` asserts it too because it is a creation point: deferring to the next `sync` leaves a freshly vendored tree undeclared in the meantime, which is the window the marker exists to close. Neither is written to `.gitmodules`. `submodule.<path>.active` is deliberately left `true`: an inactive submodule reads as uninitialized in `git submodule status` even when fully checked out, which would make every drift report claim a missing worktree, and `git submodule init` flips it back regardless. `ReposSyncReport` gains `boundaryMarked`.

  `ReposDrift.check` reconciles a fifth authority, the superproject's local git config, and reports two new drift kinds.

  `localRegistrationDivergence` fires when a checkout is still registered under a pre-canonicalization section name. The manifest, `.gitmodules`, the index and the worktree can all agree while the local registration disagrees, which previously read as clean while `git submodule status` reported a healthy checkout as uninitialized. The module gitdir's own path is the precise link between the two names, since git names it after the registration name in force at creation and never renames it.

  `nestedSubmoduleDivergence` fires when a vendored repo's own submodule is materialized and off the commit its pinned parent records. Sparse-checkout governs only the parent's tracked files, so a manifest `sparse` list never covers gitlink entries and a nested tree can present source from a version the manifest does not pin.

  `ReposManager.add` accepts an `orientation` option and `ReposManager.remove` returns the whole removed entry as `removedEntry`. Remove-then-re-add is the standing remedy for several vendored-tree problems, and without these a caller following it destroyed the entry's orientation block with nothing downstream reporting the loss.

### Bug Fixes

- `ReposManager.sync` and `ReposManager.restore` deinitialize a vendored repo's own submodules rather than reporting success while leaving them materialized. A plain reset does not recurse, so a diverged nested checkout previously survived every repair while keeping the parent permanently dirty, and `sparseApplied` named repos whose excluded directories were still on disk.

  `ReposManager.restore` re-reads each worktree after resetting it and reports any repo that is still dirty in a new `stillDirty` field, so a reset that ran without achieving anything is no longer indistinguishable from one that worked. [#464][#464]

### Minor Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#464]: https://github.com/savvy-web/systems/pull/464

## 5.5.2

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.11.0 | ^0.11.1 | [#453][#453] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#453]: https://github.com/savvy-web/systems/pull/453

## 5.5.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/commands | dependency | updated | ^0.3.1 | ^0.4.0 |  |
  | @effected/git | dependency | updated | ^0.6.0 | ^0.7.0 |  |
  | @effected/glob | dependency | updated | ^0.2.2 | ^0.3.0 |  |
  | @effected/jsonc | dependency | updated | ^0.5.2 | ^0.6.0 |  |
  | @effected/package-json | dependency | updated | ^0.7.3 | ^0.8.0 |  |
  | @effected/templates | dependency | updated | ^0.1.1 | ^0.2.0 |  |
  | @effected/walker | dependency | updated | ^0.3.4 | ^0.4.0 |  |
  | @effected/workspaces | dependency | updated | ^0.10.2 | ^0.11.0 |  |
  | @effected/yaml | dependency | updated | ^0.6.1 | ^0.7.0 |  |
  | effect | peerDependency | updated | 4.0.0-beta.101 | 4.0.0-beta.107 | [#449][#449] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#449]: https://github.com/savvy-web/systems/pull/449

## 5.5.0

### Features

- ### `ReposManager` gains full lifecycle operations: `remove`, `rename`, `restore`
  `ReposManager` now supports the complete vendored-repo lifecycle alongside the existing `status`/`sync`/`add`/`pin`/`note`:
  - `remove(root, name)` — unvendors a repo: deletes the gitlink and module gitdir, drops the `.gitmodules` section, and removes the manifest entry. Its notes are returned on the result so any durable ones can be promoted elsewhere before the removal is committed.
  - `rename(root, oldName, newName)` — moves the `.repos/<name>` worktree, re-points the module gitdir's `core.worktree` in both git config locations, canonicalizes the `.gitmodules` section name, and renames the manifest key.
  - `restore(root, names?)` — hard-resets one or more vendored repos back to their staged (or committed) gitlink commit and re-applies sparse-checkout paths. Called with no names, it restores every dirty repo and reports which ones were already clean and skipped; called with explicit names, every one of them is restored regardless of cleanliness.

  All three widen `ReposManager`'s error channel with `ReposLockdownError` (see below).
  ### `ReposManager.add` is now atomic, with ls-remote ref validation
  `add` now validates the requested ref against the remote via `git ls-remote` before vendoring anything. An unresolvable ref fails with a near-miss suggestion list (e.g. `ref "mian" not found at <url>; did you mean: main, maint?`) instead of a bare git error. If any step of the vendor sequence fails partway, `add` rolls back what it already did rather than leaving a half-initialized submodule; interrupted state is resumable on a subsequent `add` call for the same repo.
  ### `ReposDrift`: read-only four-authority reconciliation
  New `Repos.ReposDrift` service (`Repos.ReposDrift.layer`, needs `ReposConfigStore | Git | FileSystem | Path`) reconciles the manifest, `.gitmodules`, the worktree, and `git submodule status` for every vendored repo and reports every disagreement it finds via `check(root)`, returning a `ReposDriftReport` (`{ drifts: RepoDrift[], clean: boolean }`). Each `RepoDrift` names the repo, a `kind` (`urlMismatch`, `pathMismatch`, `unregisteredManifestEntry`, `orphanGitmodulesEntry`, `missingWorktree`, `checkoutDiverged`, `missingShallow`, `gitmodulesUnparsable`), a human-readable `detail`, and — for value mismatches — the disagreeing `manifestValue`/`observedValue` pair. `check` is read-only: it never stages anything and runs unmodified against a `ReposLockdown`-locked tree. Surfaced by `savvy repos status --drift` and the `mcp` `repos_inspect` drift mode.
  ### Index-aware repo status
  `ReposManager.status` now reports three distinct commit fields per repo instead of one: `stagedCommit` (the gitlink oid staged in the index, visible before a pin is committed), `committedCommit` (the oid committed at `HEAD`), and `checkedOutCommit` (what's actually checked out in the submodule worktree). The existing `commit` field is retained as a deprecated alias of `stagedCommit` for one release.
  ### `ReposManager.sync` reconciles submodule URLs and registers orphan manifest entries
  `sync` now also reconciles a `.gitmodules` submodule URL that has drifted from the manifest (reported as `urlSynced`) and registers manifest entries with no corresponding gitlink at all (reported as `registered`), in addition to its existing initialize/sparse-apply/stale-lock-clearing behavior.

### Bug Fixes

- `ReposManager.note`'s `promote` operation now appends the note to the target document (`layout` or `startHere`) instead of overwriting it.
- `ReposConfigStore.update` now serializes manifest reads and writes behind an exclusive lock file, so concurrent callers queue instead of racing a lost update.

### Documentation

- ### Migrating an existing checkout after a `.gitmodules` section rename
  This repo's own `.repos/effect` entry has its `.gitmodules` section canonicalized from `[submodule "effect-smol"]` to `[submodule ".repos/effect"]` as part of this release, ahead of the new `rename` operation existing to do this safely. Renaming a section name in `.gitmodules` directly (rather than via `rename`) does not touch a contributor's own local `.git/config`, which stays registered under the old name — `git submodule status` then reports a perfectly healthy checkout as uninitialized (a leading `-`).

  After pulling this change, run `git submodule sync -- .repos/effect` followed by `git submodule init -- .repos/effect` to re-register the local `.git/config` under the canonical name. `savvy repos sync` does **not** do this on its own when the worktree is already present and the remote URL hasn't changed (verified against a scratch repo) — its reconciliation only fires a re-registration on a URL mismatch, not on a section-name-only rename. The module gitdir itself (`.git/modules/.repos/effect-smol`) needs no action: it's resolved from the worktree's own `.git` pointer file, not by name, so it keeps working from wherever it already is. [#436][#436]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/git | dependency | updated | ^0.5.2 | ^0.6.0 |  |
  | @effected/workspaces | dependency | updated | ^0.10.0 | ^0.10.2 | [#436][#436] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#436]: https://github.com/savvy-web/systems/pull/436

## 5.4.0

### Features

- ### `ReposLockdown`: OS-level read-only permissions for vendored repos
  New `Repos.ReposLockdown` service (`Repos.ReposLockdownShape`, `Repos.ReposLockdown.layer`) chmods a vendored repo's working tree and its `.git/modules` gitdir to read-only (`0444` files, `0555` directories) after every mutation, and back to writable around a deliberate one. `lock`/`unlock` walk both trees recursively; `withUnlocked` wraps an effect so the tree is writable only for its duration, re-locking even on failure.

  `ReposManager.sync`, `.add`, and `.pin` now call `withUnlocked` around their git mutations and lock the tree once they finish, so a vendored repo stays chmod-read-only outside those three entry points — accidental edits fail at the filesystem level instead of only being caught by the repos Bash guard hook. All three methods' error channels gain the new `ReposLockdownError` (also exported), and `ReposManager.layer` now additionally requires `ReposLockdown` alongside its existing dependencies.

  A consumer assembling `ReposManager.layer` by hand needs to provide `Repos.ReposLockdown.layer` (platform-only requirements: `FileSystem`/`Path`) in addition to `ReposConfigStore` and `Git`. [#429][#429]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/commands | dependency | updated | ^0.2.1 | ^0.3.1 |  |
  | @effected/workspaces | dependency | updated | ^0.9.5 | ^0.10.0 | [#429][#429] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#429]: https://github.com/savvy-web/systems/pull/429

## 5.3.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/package-json | dependency | updated | ^0.7.2 | ^0.7.3 |  |
  | @effected/workspaces | dependency | updated | ^0.9.4 | ^0.9.5 | [#427][#427] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#427]: https://github.com/savvy-web/systems/pull/427

## 5.3.0

### Features

- ### Commit bodies target a scannable summary, not a design document
  `verbosityRule` now advises past 12 body lines or 150 words, down from 25 and 400. The house format is three to five bullets, or one to two short paragraphs, plus the two trailer lines the rule counts — so the old thresholds admitted bodies several times longer than anything intended to survive a squash merge. The advisory text now says why brevity is correct here and points depth at the PR description.

  `VERBOSITY_LINE_THRESHOLD` and `VERBOSITY_WORD_THRESHOLD` are exported, so a consumer asserting on the numbers can bind to the constants.

### Bug Fixes

- ### `hasClosingTrailer` reads every id in a comma-separated trailer
  The house format puts every issue on one trailer, as `Closes #247, #248, #251`. The previous pattern anchored on `keyword` followed by a single reference, so it matched only the first id and the `closes-trailer` rule reported a missing trailer that was plainly present. It now captures the whole reference list and scans it, and additionally accepts the `and` and `Closes:` spellings. [#420][#420]

### Minor Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#420]: https://github.com/savvy-web/systems/pull/420

## 5.2.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/commands | dependency | updated | ^0.2.0 | ^0.2.1 |  |
  | @effected/git | dependency | updated | ^0.5.1 | ^0.5.2 |  |
  | @effected/glob | dependency | updated | ^0.2.1 | ^0.2.2 |  |
  | @effected/jsonc | dependency | updated | ^0.5.1 | ^0.5.2 |  |
  | @effected/package-json | dependency | updated | ^0.7.1 | ^0.7.2 |  |
  | @effected/templates | dependency | updated | ^0.1.0 | ^0.1.1 |  |
  | @effected/walker | dependency | updated | ^0.3.3 | ^0.3.4 |  |
  | @effected/workspaces | dependency | updated | ^0.9.3 | ^0.9.4 |  |
  | @effected/yaml | dependency | updated | ^0.6.0 | ^0.6.1 | [#416][#416] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#416]: https://github.com/savvy-web/systems/pull/416

## 5.2.0

### Breaking Changes

- ### Layer statics replace `XLive` exports
  Every service's production layer moves from a standalone `XLive` const to a `.layer` static on the service's own `Context.Service` class. The old `XLive` names are removed from the package's exports — both the flat services and the `Changesets`, `Repos`, and `Turbo` namespaces.
  ```typescript
  // Before
  import { BiomeSchemaSyncLive, ChangesetConfigReaderLive, ConfigDiscoveryLive } from "@savvy-web/silk-effects";

  Effect.provide(BiomeSchemaSyncLive);
  Effect.provide(ChangesetConfigReaderLive);
  Effect.provide(ConfigDiscoveryLive);

  // After
  import { BiomeSchemaSync, ChangesetConfigReader, ConfigDiscovery } from "@savvy-web/silk-effects";

  Effect.provide(BiomeSchemaSync.layer);
  Effect.provide(ChangesetConfigReader.layer);
  Effect.provide(ConfigDiscovery.layer);
  ```
  Affected services: `BiomeSchemaSync`, `ChangesetConfig`, `ChangesetConfigReader`, `ConfigDiscovery`, `SilkWorkspaceAnalyzer`, `Changesets.BranchAnalyzer`, `Changesets.ConfigInspector`, `Changesets.DepsRegen`, `Changesets.GitHubService`, `Changesets.ReleasePlanner`, `Repos.ReposConfigStore`, `Repos.ReposManager`, and `Turbo.TurboInspector`.

  `SilkPublishability` carries two production layers rather than one, so both move to statics: `SilkPublishability.layer` (the default detector) and `SilkPublishability.layerAdaptive` (the config-aware variant, replacing `PublishabilityDetectorAdaptiveLive`).

  This is a genuine breaking change to the package's export surface, released as a minor bump rather than a major: consumption of `@savvy-web/silk-effects` is effectively in-house across the Silk Suite, so the migration cost is contained and immediate. [#408][#408]

### Documentation

- Corrects stale `Context.Tag` references left over from the v4 migration to `Context.Service`, verified against the current source:
  - `docs/04-changeset-config.md` — the `ChangesetConfigReader` and `ChangesetConfig` service code blocks now show the real `Context.Service<Self, Shape>()("<id>")` form, each with its companion `*Shape` interface.
  - `docs/05-config-discovery.md` — the `ConfigDiscovery` service code block, same correction.
  - `docs/06-biome-sync.md` — the `BiomeSchemaSync` service code block, same correction.
  - `src/changesets/services/changelog.ts` — the module's TSDoc comment, which reaches the published API docs, now says `Context.Service` rather than `Context.Tag`. [#408][#408]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/package-json | dependency | updated | ^0.6.1 | ^0.7.1 |  |
  | @effected/workspaces | dependency | updated | ^0.9.1 | ^0.9.3 | [#400][#400] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#400]: https://github.com/savvy-web/systems/pull/400

[#408]: https://github.com/savvy-web/systems/pull/408

## 5.1.3

### Bug Fixes

- Guard against missing version endpoints on changesets releases typed as none. The changesets types package only guarantees oldVersion and newVersion on the major, minor and patch arms of ComprehensiveRelease, so an entry typed none may carry neither.

  The dependency changelog table now drops entries missing either endpoint rather than rendering an empty From or To cell. Maintenance-reason derivation no longer names a none co-member as a release trigger, which printed an unchanged version as the cause of the release. Next-version resolution skips releases with no newVersion instead of overwriting the seeded current version with undefined. [#398][#398]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | :-- | :-- | :-- | :-- | :-- | --- |
  | @changesets/apply-release-plan | dependency | updated | ^8.0.0-next.7 | ^8.0.0-next.9 |  |
  | @changesets/get-github-info | dependency | updated | ^1.0.0-next.3 | ^1.0.0-next.4 |  |
  | @changesets/get-release-plan | dependency | updated | ^5.0.0-next.7 | ^5.0.0-next.9 |  |
  | @changesets/types | devDependency | updated | ^7.0.0-next.6 | ^7.0.0-next.8 | [#398][#398] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#398]: https://github.com/savvy-web/systems/pull/398

## 5.1.2

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/commands | dependency | updated | ^0.1.0 | ^0.2.0 |  |
  | @effected/package-json | dependency | updated | ^0.6.0 | ^0.6.1 |  |
  | @effected/workspaces | dependency | updated | ^0.9.0 | ^0.9.1 | [#396][#396] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#396]: https://github.com/savvy-web/systems/pull/396

## 5.1.1

### Documentation

- Documents the `Changesets` namespace services in the README, which previously appeared only as a single line in the feature list:
  - `ChangesetLinter` — static, synchronous validation of a changeset file against the Silk section rules
  - `ConfigInspector` — resolves `.changeset/config.json` into an attributed view of the workspace, and maps arbitrary file paths to the package that owns them
  - `ReleasePlanner` — `plan`, `preview` and `apply` over the genuine changesets engine, including the `changelogModules` option for callers running without `node_modules`
  - `BranchAnalyzer` — classifies a branch diff by owning package
  - `DepsRegen` — the `plan`/`execute` split behind dependency changesets, with the batteries-included `DepsRegenDefault` layer

  Each entry states its real layer requirements, verified against the source rather than carried over from prose.

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 5.1.0

### Features

- ### `ReleasePlanner.preview` accepts `changelogModules`
  `preview` now takes the same `changelogModules` option `apply` has, mapping configured changelog ids to absolute module paths:
  ```ts
  const preview = yield* planner.preview(root, {
  	changelogModules: { "@savvy-web/changelog": changelogModulePath },
  });
  ```
  Rendering `changelogEntry` resolves the changelog module named in `.changeset/config.json`, so a caller running before `node_modules` exists — a bundled GitHub Action reading a release plan, for instance — could not use `preview` at all. Resolution failed inside `import-meta-resolve` and surfaced only as `Release plan error (preview): expected to be defined`. Mapping the id gives the engine an absolute path to import instead.

  The option behaves as it does on `apply`: `config.changelog[0]` must be a key of the map, an unmapped id fails with a `ReleasePlanError` naming the supported keys, and the engine's `format` integration is disabled so the caller owns formatting. Omitting the option preserves the previous behaviour exactly. `plan` is unchanged — it renders no changelog and so resolves no module.

### Bug Fixes

- A changelog id naming an `Object.prototype` member — `toString`, `constructor`, `valueOf` — is now correctly reported as unmapped. Membership was tested with `changelogModules[id] === undefined`, which reads back an inherited function for those names, so the id skipped the typed error and the engine received a function where it expects a module specifier. This affected `apply` before `preview` existed as an option-taking member, and is fixed for both.

### Refactoring

- `preview` and `apply` now share one `withChangelogModules` config rewrite rather than carrying separate copies [#389][#389]

### Minor Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#389]: https://github.com/savvy-web/systems/pull/389

## 5.0.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/git | dependency | updated | ^0.5.0 | ^0.5.1 |  |
  | @effected/walker | dependency | updated | ^0.3.2 | ^0.3.3 | [#385][#385] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#385]: https://github.com/savvy-web/systems/pull/385

## 5.0.0

### Breaking Changes

- Several services, schemas, and errors move out of `@savvy-web/silk-effects` and onto the released `@effected/*` kit. `src/index.ts` no longer re-exports anything from the kit, so each type now has exactly one import path.
  ### Tag and versioning classification moved to `@effected/workspaces`
  `TagStrategy`, `TagStrategyLive`, `TagStrategyShape`, `TagStrategyType`, `VersioningStrategy`, `VersioningStrategyLive`, `VersioningStrategyShape`, `VersioningStrategyResult`, `VersioningStrategyType`, `TagFormatError`, and `VersioningDetectionError` are removed. The equivalent logic now lives in `@effected/workspaces` as pure value classes — `classify` is pure and total, so there is no error channel to catch:
  ```typescript
  import { VersioningStrategy } from "@effected/workspaces";

  const strategy = VersioningStrategy.classify({ packages: publishablePackages, fixedGroups });
  const tags = strategy.tagsFor([{ name: "@savvy-web/silk-effects", version: "1.0.0" }]);
  // => [ReleaseTag { value: "@savvy-web/silk-effects@1.0.0" }]
  ```
  ### Tool discovery and command execution moved to `@effected/commands`
  `ToolDiscovery`, `ToolDiscoveryLive`, `ToolDiscoveryShape`, the `ToolDefinition`/`ResolvedTool`/`ToolResults` schemas, `ToolNotFoundError`, `ToolResolutionError`, `ToolVersionMismatchError`, and `ToolCommand` are removed in favor of `@effected/commands`'s `ToolDiscovery` service, wired to a workspace with `Workspaces.localExecLayer()`:
  ```typescript
  import { ToolDiscovery } from "@effected/commands";
  import { Workspaces } from "@effected/workspaces";

  const ToolsLive = ToolDiscovery.layer.pipe(Layer.provide(Workspaces.localExecLayer()));
  ```
  `Turbo.TurboInspectorLive` now requires this kit `ToolDiscovery` in place of the deleted local service.
  ### Managed section templating moved to `@effected/templates`
  `ManagedSection`, `ManagedSectionLive`, `ManagedSectionShape`, the `SectionDefinition`/`SectionBlock`/`SectionResults`/`CommentStyle` schemas, and `SectionParseError`, `SectionValidationError`, `SectionWriteError` are removed. Husky hook sections now render through `@effected/templates`'s `ManagedSection` service:
  ```typescript
  import { ManagedSection } from "@effected/templates";

  const ms = yield* ManagedSection;
  const results = yield* ms.syncAll(".husky/commit-msg", [
  	/* section list */
  ]);
  ```
  `SavvySections` is rewritten on the kit's `SectionId` type, whose keys are uppercase (`SAVVY-BASE`, `SAVVY-HOOKS`) — marker compatibility with already-installed hook files is preserved.
  ### Removed with no replacement
  The changesets `MarkdownService`, `MarkdownLive`, and `MarkdownShape` are deleted outright — they had zero call sites.
  ### Layer requirement changes
  `SilkWorkspaceAnalyzer`'s layer requirements are reduced to four. A consumer providing its own layer graph for these services should re-check what each service now requires before upgrading.
  ### Migration
  Add `@effected/commands`, `@effected/templates`, and `@effected/workspaces` (already transitive dependencies of this package) to your own manifest if you import them directly, then replace each removed import with its kit equivalent listed above. [#382][#382]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/package-json | dependency | updated | ^0.5.2 | ^0.6.0 |  |
  | @effected/workspaces | dependency | updated | ^0.8.0 | ^0.9.0 |  |
  | @effected/commands | dependency | added | — | ^0.1.0 |  |
  | @effected/templates | dependency | added | — | ^0.1.0 | [#382][#382] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#382]: https://github.com/savvy-web/systems/pull/382

## 4.2.6

### Bug Fixes

- The changesets `ConfigInspector` fallback-scope builder now honors `.changeset/config.json`'s `privatePackages.version` — a private root or private workspace package joins the release surface instead of yielding an empty `packages[]` and leaving every file unmapped.
- `ConfigInspector.classify` no longer lets a root-as-package scope win directory containment ahead of a more specific claim. Because the root's workspace directory contains every file in the repo, a versioned root would otherwise shadow the `additionalScopes` and `versionFiles` a config declared for any path outside a sub-package directory. The root now applies as a last-resort fallback, which is what a single-package root-as-package repo relies on. [#373][#373]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/git | dependency | updated | ^0.4.2 | ^0.5.0 |  |
  | @effected/package-json | dependency | updated | ^0.5.1 | ^0.5.2 |  |
  | @effected/workspaces | dependency | updated | ^0.7.0 | ^0.8.0 |  |
  | @effected/yaml | dependency | updated | ^0.5.1 | ^0.6.0 | [#375][#375] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#373]: https://github.com/savvy-web/systems/pull/373

[#375]: https://github.com/savvy-web/systems/pull/375

## 4.2.5

### Bug Fixes

- ### Dependency table cells are no longer markdown-escaped
  Dependency table cells are now written to markdown verbatim instead of being escaped. Version specifiers and package names survive serialization intact, so a generated changeset reads `~0.2.1` and `some_pkg` rather than `\~0.2.1` and `some\_pkg`.

  The escaping came from `remark-stringify`, which backslashes any character that could open a markdown construct — with GFM enabled `~` is the strikethrough delimiter and `_` opens emphasis. It affected every table cell, not just tilde ranges, and compounded each time a table was re-serialized through consolidation or PR-body reconstruction.
  - Cells are marked literal and escape only `|` and `\`, the two characters that would otherwise break the table grid
  - Fixes both write paths — the markdown-string serializer and the mdast table node the dependency-table aggregation plugin inserts into a changeset AST
  - Prose elsewhere in a changeset keeps normal markdown escaping

  ### Hook-injected catalogs now produce dependency rows
  A dependency declared against a catalog that is injected at install time by a pnpmfile hook — rather than written into `pnpm-workspace.yaml` or recorded in the lockfile's `catalogs:` block — resolved to nothing on both sides of a diff. The two raw specifiers compared equal and no row was emitted, so a real version movement produced no changeset at all.

  The dependency diff now resolves specifiers per lockfile importer, which answers from the importer's own recorded versions when the catalog set cannot.
  - Requires `@effected/workspaces` 0.7.0, which adds the importer-scoped resolution the fix reads through
  - Scoped to the declaring importer rather than the workspace as a whole, so a repo whose packages hold different versions of the same dependency gets a correct answer per package instead of none
  - Plain semver ranges are unaffected and still fall through to the declared specifier

  ### CSH005 now judges the same value under both linters
  The markdownlint implementation of CSH005 validated the raw source of a dependency table cell, while the remark implementation validated the parsed value. A cell containing a markdown escape therefore got two different verdicts: a changeset written by the older serializer, carrying `\~0.2.0`, passed `savvy changeset check` and the pre-commit hook while failing `markdownlint`.

  The markdownlint rules now resolve CommonMark backslash escapes before validating, so both implementations judge the value a reader actually sees.

  Escape resolution lives in the shared token extractors rather than in one rule, so heading-based rules are aligned too — CSH002 previously compared a raw heading against the category list while its remark counterpart compared the parsed one.
  - Affects existing changesets written before the escaping fix above; regenerating one clears it either way
  - A value that is genuinely invalid once unescaped is still reported
  - Only ASCII punctuation is unescaped, per CommonMark, so a backslash before a space stays literal [#369][#369]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/workspaces | dependency | updated | ^0.6.2 | ^0.7.0 | [#369][#369] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#369]: https://github.com/savvy-web/systems/pull/369

## 4.2.4

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/git | dependency | updated | ^0.4.1 | ^0.4.2 |  |
  | @effected/glob | dependency | updated | ^0.2.0 | ^0.2.1 |  |
  | @effected/jsonc | dependency | updated | ^0.5.0 | ^0.5.1 |  |
  | @effected/package-json | dependency | updated | ^0.5.0 | ^0.5.1 |  |
  | @effected/walker | dependency | updated | ^0.3.1 | ^0.3.2 |  |
  | @effected/workspaces | dependency | updated | ^0.6.1 | ^0.6.2 |  |
  | @effected/yaml | dependency | updated | ^0.5.0 | ^0.5.1 | [#364][#364] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#364]: https://github.com/savvy-web/systems/pull/364

## 4.2.3

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/package-json | dependency | updated | ^0.4.2 | ^0.5.0 |  |
  | @effected/workspaces | dependency | updated | ^0.6.0 | ^0.6.1 | [#351][#351] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#351]: https://github.com/savvy-web/systems/pull/351

## 4.2.2

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | prettier | dependency | updated | ^3.9.5 | ^3.9.6 | [#349][#349] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#349]: https://github.com/savvy-web/systems/pull/349

## 4.2.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/package-json | dependency | updated | ^0.4.1 | ^0.4.2 |  |
  | @effected/workspaces | dependency | updated | ^0.5.2 | ^0.6.0 | [#342][#342] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#342]: https://github.com/savvy-web/systems/pull/342

## 4.2.0

### Bug Fixes

- `Lint.PnpmWorkspace.formatContent` no longer post-processes its output through Prettier. It now stringifies directly via `@effected/yaml` with `quoteStyle: "double"` and `indentSequences: true`, producing the repo's byte format in one pass. This fixes a formatter regression where scoped package keys in `pnpm-workspace.yaml` were rewritten from double to single quotes (`"@parcel/watcher"` -> `'@parcel/watcher'`) on every `savvy lint fmt pnpm-workspace` run, causing churn on every format pass.

  `formatContent` also dropped its now-unused `filepath` parameter, since there is no longer a second printer (Prettier) that needed it to resolve config.
  - Fixed scoped-package-key quote-style churn in `pnpm-workspace.yaml` formatting
  - `PnpmWorkspace.formatContent(content)` no longer takes a `filepath` argument

### Refactoring

- Replaced `sort-package-json` with `@effected/package-json`'s `PackageJsonFormat.sortValue`/`formatToString` (byte-identical output)
- `SilkPublishability` now reads `WorkspacePackage.workspaceRoot` from the discovered package instead of deriving it internally
- Changeset glob and version-file matching moved to `@effected/glob`'s `compileResult` and `@effected/walker`'s `compileAndExpand`, fixing a latent dot-glob dialect divergence between attribution and materialization (wildcard segments matching dotted directories now agree across both paths) [#336][#336]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | sort-package-json | dependency | removed | ^4.0.0 | — |  |
  | @effected/glob | dependency | updated | ^0.1.2 | ^0.2.0 |  |
  | @effected/jsonc | dependency | updated | ^0.4.0 | ^0.5.0 |  |
  | @effected/package-json | dependency | updated | ^0.3.1 | ^0.4.1 |  |
  | @effected/walker | dependency | updated | ^0.2.2 | ^0.3.1 |  |
  | @effected/workspaces | dependency | updated | ^0.4.1 | ^0.5.2 |  |
  | @effected/yaml | dependency | updated | ^0.4.0 | ^0.5.0 | [#336][#336] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#336]: https://github.com/savvy-web/systems/pull/336

## 4.1.0

### Features

- Added `Lint.PnpmWorkspace.formatContent(content, filepath?)` — a public static that stringifies sorted `pnpm-workspace.yaml` content and normalizes it through Prettier's YAML printer to the repo's canonical byte format (2-space block-sequence indent, double-quoted scalars).

  `Lint` handlers have two entry points that must never drift from each other: the lint-staged `create()` handler and the `savvy lint fmt <name>` CLI subcommand. `formatContent` is now the single source of truth both call, so the two paths always produce identical bytes for the same file.
  ````typescript
  import { Lint } from "@savvy-web/silk-effects";

  const formatted = await Lint.PnpmWorkspace.formatContent(sortedContent, "pnpm-workspace.yaml");
  ``` [#328](https://github.com/savvy-web/systems/pull/328) Thanks [@spencerbeggs](https://github.com/spencerbeggs)!
  ````

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/git | dependency | updated | ^0.4.0 | ^0.4.1 |  |
  | @effected/glob | dependency | updated | ^0.1.1 | ^0.1.2 |  |
  | @effected/jsonc | dependency | updated | ^0.3.0 | ^0.4.0 |  |
  | @effected/package-json | dependency | updated | ^0.3.0 | ^0.3.1 |  |
  | @effected/walker | dependency | updated | ^0.2.1 | ^0.2.2 |  |
  | @effected/workspaces | dependency | updated | ^0.4.0 | ^0.4.1 |  |
  | @effected/yaml | dependency | updated | ^0.3.1 | ^0.4.0 | [#326][#326] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#326]: https://github.com/savvy-web/systems/pull/326

## 4.0.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @effected/git | dependency | updated | ^0.3.0 | ^0.4.0 |  |
  | @effected/glob | dependency | updated | ^0.1.0 | ^0.1.1 |  |
  | @effected/walker | dependency | updated | ^0.2.0 | ^0.2.1 |  |
  | @effected/workspaces | dependency | updated | ^0.3.0 | ^0.3.1 |  |
  | @effected/yaml | dependency | updated | ^0.2.0 | ^0.3.0 | Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

## 4.0.0

### Breaking Changes

- The library now targets `effect@4` and peers on `catalog:effectPeers`; the `@effect/platform` peer is dropped because its abstractions moved into core `effect`.
- All 19 services convert from `Context.Tag` to class-based `Context.Service`, and each now exports a companion `*Shape` interface for structural consumers.
- Result schemas, tagged errors, and value objects are rebuilt on the v4 `Schema` surface; consumers that embed these types (notably the MCP tool contracts) must update to the v4 shapes.

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | jsonc-effect | dependency | removed | ^0.3.1 | — |  |
  | semver-effect | dependency | removed | ^0.3.1 | — |  |
  | tinyglobby | dependency | removed | ^0.2.17 | — |  |
  | workspaces-effect | dependency | removed | ^2.1.0 | — |  |
  | yaml | dependency | removed | ^2.9.0 | — |  |
  | yaml-effect | dependency | removed | ^0.7.2 | — |  |
  | @effect/platform | peerDependency | removed | ^0.96.0 | — |  |
  | effect | peerDependency | updated | ^3.21.0 | catalog:effectPeers |  |
  | @effected/git | dependency | added | — | ^0.3.0 |  |
  | @effected/glob | dependency | added | — | ^0.1.0 |  |
  | @effected/jsonc | dependency | added | — | ^0.2.0 |  |
  | @effected/package-json | dependency | added | — | ^0.3.0 |  |
  | @effected/walker | dependency | added | — | ^0.2.0 |  |
  | @effected/workspaces | dependency | added | — | ^0.3.0 |  |
  | @effected/yaml | dependency | added | — | ^0.2.0 | [#312][#312] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Other

- Git invocation unifies onto `@effected/git`, including the repos manager's full mutating tier; workspace discovery moves to `@effected/workspaces` with deterministic per-package root derivation.
- Glob, JSONC, YAML, and directory walking adopt `@effected/glob`, `@effected/jsonc`, `@effected/yaml`, and `@effected/walker`, retiring the hand-rolled glob walker for `Walker.descend`. [#312][#312]

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#312]: https://github.com/savvy-web/systems/pull/312

## 3.3.1

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | workspaces-effect | dependency | updated | ^2.0.3 | ^2.1.0 | [#304][#304] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#304]: https://github.com/savvy-web/systems/pull/304

## 3.3.0

### Features

- ### `Repos` namespace: vendored reference repos
  Adds a new public `Repos` namespace for managing vendored reference repos under a project's `.repos/` directory — git submodules kept purely as read-only agent authorities, never forks to modify.
  ```ts
  import { Repos } from "@savvy-web/silk-effects";

  const manager = yield* Repos.ReposManager;
  const report = yield* manager.status(root);
  // report.clean, report.repos[].{ name, ref, purpose, present, commit, dirty, staleNoteIds }
  ```
  The manifest lives at `.repos/config.json`. Each entry (`Repos.RepoEntry`) declares a `url`, a pinned `ref`, a required `purpose`, optional `sparse` checkout paths, an optional `orientation` block (`layout`, `keyPaths`, `startHere`), and up to ten agent-authored `notes` — each stamped with a content-hash `id` and the ref it was written against.

  Two services back the namespace:
  - `Repos.ReposConfigStore` — reads, validates, and writes the manifest.
  - `Repos.ReposManager` — drift reporting (`status`), idempotent self-healing sync that clears stale git lock files before reinitializing a submodule (`sync`), staging a new vendored repo with a shallow ref fetch (`add`), re-pinning an existing entry to a new ref (`pin`), and adding, removing, or promoting agent notes (`note`). `add` and `pin` stage their changes and hand back a ready-made commit message rather than committing.

  A missing manifest is a distinct, non-error `ReposConfigError` kind (`"missing"`) from a corrupt one (`"invalid"`), so callers can render the common "nothing vendored yet" case as a friendly no-op.

### Documentation

- Corrected the `ShellScripts` lint handler's TSDoc: the exec-bit strip is now explained as intentional normalization (scripts run via `bash <script>`, so the mode is never needed at runtime), and the `.claude/scripts/` default exclude is now described as a consumer escape-hatch convention rather than something Silk itself requires — the previous comment incorrectly claimed it was needed "for lint-staged hooks to work." [#299][#299]

### Maintenance

- The generated markdownlint template now ignores `**/.repos`, so vendored submodule content is excluded from lint runs in projects that adopt the pattern via `savvy init`'s union-merge. [#292][#292]

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#292]: https://github.com/savvy-web/systems/pull/292

[#299]: https://github.com/savvy-web/systems/pull/299

## 3.2.5

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | shell-quote | dependency | updated | ^1.9.0 | ^1.10.0 | [#283][#283] Thanks [@savvy-web-bot](https://github.com/apps/savvy-web-bot)! |

[#283]: https://github.com/savvy-web/systems/pull/283

## 3.2.4

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | prettier | dependency | updated | ^3.9.4 | ^3.9.5 | [#278][#278] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#278]: https://github.com/savvy-web/systems/pull/278

## 3.2.3

### Bug Fixes

- `Changesets.DepsRegen.plan()` no longer deletes a pure dependency changeset it isn't about to recreate (#258). The delete set is now restricted to packages that actually produced a fresh diff in the current run, and a changeset already committed at the merge-base ref — authored by an earlier, already-merged change — is never deleted by an unrelated branch's regen pass. Previously a devDependency-only manifest change silently destroyed the package's existing dependency changeset with nothing to replace it, and running regen on an unrelated branch could wipe out release notes for already-merged work.
- `ConfigInspector` and `ChangesetConfig` gained a `refresh()` method that drops their per-root caches, which otherwise never expire. `DepsRegen.plan()` now calls both up front, so long-lived host processes (for example, an MCP server holding one `DepsRegen` for its whole lifetime) see on-disk `.changeset/config.json` edits — the `ignore` list, `privatePackages.version`, and `baseBranch` — made between calls (#229). [#267][#267]

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#267]: https://github.com/savvy-web/systems/pull/267

## 3.2.2

### Bug Fixes

- Replaced the unanchored trailing-slash regex in the workspace analysis `sameRegistry` comparison with a shared index-scan helper (`trimTrailingSlashes`), eliminating a polynomial-time regex (CodeQL `js/polynomial-redos`) that degraded to O(n²) on registry strings containing long interior slash runs. `normalizeDir` in the publishability service now uses the same helper. [#265][#265]

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#265]: https://github.com/savvy-web/systems/pull/265

## 3.2.1

### Bug Fixes

- `Changesets.DepsRegen.plan` now refreshes the `WorkspaceDiscovery` cache before any workspace read — the `ConfigInspector` base-branch fallback, the worktree snapshot, and the versionable-package gating — so it diffs the workspace as it is on disk at plan time. Previously, in a process that had already enumerated the workspace before manifests were edited (the natural flow of an updater tool like silk-update-action), those reads were served pre-edit manifests from the discovery layer's lifetime cache, and the plan silently collapsed to zero changesets.

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | workspaces-effect | dependency | updated | ^2.0.2 | ^2.0.3 | [#262][#262] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#262]: https://github.com/savvy-web/systems/pull/262

## 3.2.0

### Features

- ### Refuse to publish a directory the prod `targets.json` binding does not describe
  `SilkPublishability.resolveTargets` now asserts that every surviving target's directory is one of the group directories named by the package's `dist/prod/targets.json`, whenever that binding exists. A directory outside it means publishability detection did not select the prod build output.

  This is the `yaml-effect@0.7.1` shape from #143: silk mode was misdetected, detection fell through to the vanilla `publishConfig.directory` branch and picked `dist/dev/pkg`, and the dev manifest — still carrying `catalog:` specifiers — was packed and published. The published package could not be installed anywhere (`EUNSUPPORTEDPROTOCOL: Unsupported URL Type "catalog:"`).
  - New `PublishTargetBindingError` (exported) carries the package, the directory detection chose, and the directories the binding actually binds.
  - `resolveTargets` gains that error in its error channel; it was previously `never`. Callers must handle or propagate it.
  - Before the prod build writes a binding there is nothing to check, so pre-build placeholder directories are left alone.

  Refs #143, #144. [#257][#257]

### Minor Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#257]: https://github.com/savvy-web/systems/pull/257

## 3.1.0

### Features

- `DepsRegen` gains batch and exclude controls for regenerating dependency changesets across several packages in a single call:
  - `DepsRegenOptions.packages` — restrict a run to a list of workspace packages, unioned with the existing single-package `package` option. Explicit targets bypass the versionable gate but not the ignore list.
  - `DepsRegenOptions.exclude` — drop packages from scope entirely: nothing is written for them, and their existing pure-dependency changesets are left untouched. `exclude` wins over both `package` and `packages`.

  ```ts
  import { Changesets } from "@savvy-web/silk-effects";

  const plan = yield* Changesets.DepsRegen.plan({
  	cwd: process.cwd(),
  	packages: ["@scope/a", "@scope/b"],
  	exclude: ["@scope/c"]
  });
  ```

### Bug Fixes

- `computeWorkspaceDependencyDiffs` no longer reports a dependency reclassified between fields at an unchanged resolved version (e.g. moved from `devDependencies` to `dependencies` with no version bump) as an unrelated removed row plus an added row — the pair now collapses to nothing. A move that also changes the resolved version still produces both rows.
- `BranchAnalyzer.analyzeBranch` no longer reports the branch's own `.changeset/*.md` files in `files[]` / `unmappedFiles` — they are the artifact being reconciled, never a classification question. [#241][#241]

### Minor Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#241]: https://github.com/savvy-web/systems/pull/241

## 3.0.3

### Bug Fixes

- `VersionFiles.updateFile` now performs format-preserving in-place edits via jsonc-effect's `modify`/`applyEdits` (minimal edit spans, requires `jsonc-effect >= 0.3.1`) instead of round-tripping through `JSON.parse`/`JSON.stringify`, so a version bump produces a one-line diff and the rest of the document — inline arrays, comments, indentation — survives byte-for-byte (closes #234)
- JSONC documents (comments, trailing commas) are now supported in versionFiles-managed files; the dry-run preview paths in `processVersionFiles`/`processResolvedVersionFiles` parse via jsonc-effect too, so a commented file previews cleanly instead of throwing
- A wildcard-free JSONPath whose leaf property does not yet exist is now inserted using the document's detected indent, instead of being silently skipped [#235][#235]

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | jsonc-effect | dependency | updated | ^0.3.0 | ^0.3.1 | [#235][#235] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#235]: https://github.com/savvy-web/systems/pull/235

## 3.0.2

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | yaml-effect | dependency | updated | ^0.7.0 | ^0.7.2 |  |
  | workspaces-effect | dependency | updated | ^2.0.1 | ^2.0.2 | [#232][#232] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#232]: https://github.com/savvy-web/systems/pull/232

## 3.0.1

### Bug Fixes

- `ChangesetConfigReader` now recognizes the standalone `@savvy-web/changelog` package as a Silk changelog adapter. Configs written by the new `savvy init` (which uses `@savvy-web/changelog` as the canonical `changelog` id) were silently decoded as plain non-Silk configs because the id matched neither legacy marker substring. The two legacy id families (`@savvy-web/changesets` and `@savvy-web/silk/changesets`) remain accepted.

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 3.0.0

### Breaking Changes

- Migrates the changesets integration from the stable v2 line to the v3 `next` prereleases (`@changesets/apply-release-plan@^8.0.0-next.7`, `@changesets/config@^4.0.0-next.6`, `@changesets/get-release-plan@^5.0.0-next.7`, `@changesets/get-github-info@^1.0.0-next.3`, `@changesets/types@^7.0.0-next.6`). The underlying release-plan engine, config reader, and GitHub info client are all new major versions with their own behavior changes; test upgrades against a real changeset flow before relying on it in CI.
- `ReleasePlanner` now drives the v3 engine directly: config loading uses the non-throwing `readConfig` result (invalid config now surfaces as a description-only failure rather than a thrown parse error) and workspace discovery consumes the manypkg v3 `Packages` shape natively. The v1-shaped compatibility adapter that previously bridged `@manypkg/get-packages@3.x` down to the engine's v1 `Packages` contract has been deleted.

### Features

- ### `changelogModules` option on `ReleasePlanner.apply`
  `apply()` accepts a new `changelogModules` option mapping configured changelog ids to absolute module paths, for consumers that don't have `node_modules` available at release time (like this repo's own release action):
  ```ts
  yield* releasePlanner.apply(root, {
  	changelogModules: {
  		"@savvy-web/changelog": "/abs/path/to/changelog-module.js",
  	},
  });
  ```
  When set, the configured changelog id in `config.changelog[0]` must be a key of the map — unmapped ids fail with a typed `ReleasePlanError` — and the engine's own `format` integration is suppressed for that run.
  ### Vendored GitHub info adapter tracks the renamed upstream API
  The vendored `getGitHubInfo` helper now calls the v1 `getCommitInfo` API (upstream renamed `getInfo`) and adapts its structured `CommitInfo | undefined` result back to the existing `GitHubCommitInfo` shape, which is unchanged — no consumer-facing type changes here, only an internal adapter update plus not-found handling for the new `undefined` return case.

### Dependencies

- | Dependency | Type | Action | From | To |  |
  | --- | --- | --- | --- | --- | --- |
  | @changesets/apply-release-plan | dependency | updated | ^7.1.1 | ^8.0.0-next.7 |  |
  | @changesets/config | dependency | updated | ^3.1.4 | ^4.0.0-next.6 |  |
  | @changesets/get-github-info | dependency | updated | ^0.8.0 | ^1.0.0-next.3 |  |
  | @changesets/get-release-plan | dependency | updated | ^4.0.16 | ^5.0.0-next.7 | [#218][#218] Thanks [@spencerbeggs](https://github.com/spencerbeggs)! |

[#218]: https://github.com/savvy-web/systems/pull/218

## 2.1.0

### Features

- ### Release lines no longer carry commit-link prefixes
  Generated CHANGELOG release lines drop the ``[`abc1234`](.../commit/abc1234)`` prefix that used to lead every entry. Squash-merge workflows collapse a PR into a single squash commit, so per-changeset commit links pointed at the wrong commit and added no useful history — git history is already the reference. Authored links, issue references (`Closes`/`Fixes`/`Refs`), and PR/user attribution are unchanged.

  Before:
  ```markdown
  - [`abc1234`](https://github.com/org/repo/commit/abc1234) Fixed the thing
  ```
  After:
  ```markdown
  - Fixed the thing
  ```
  One consequence: identical summaries from separate changesets now genuinely deduplicate. Commit-hash prefixes previously made every rendered line unique, which masked `DeduplicateItemsPlugin` from collapsing duplicate entries across sections.

  **Upgrading:** No action required. Regenerating `CHANGELOG.md` with this version drops the prefix on newly rendered entries; previously published entries are unaffected until re-rendered.

* ### Maintenance notes for changeset-less releases
  Version-only releases forced by `fixed`/`linked` version groups now get a generated `### Maintenance` note instead of shipping an empty version block. The note names the triggering package (e.g. "Released in lockstep with `@scope/pkg@1.2.3` (fixed version group)."), with a generic fallback sentence when the trigger can't be determined.

  New public API: `MaintenanceNotePlugin`, `deriveMaintenanceReason`, `MaintenanceReasonSchema`, `MaintenanceTriggerSchema`, the derived `MaintenanceReason`/`MaintenanceTrigger` types, and a `maintenance` option on `ChangelogTransformer`'s `TransformOptions`.
  ### Dependency tables under their own heading
  Dependency update tables are now emitted under their own `### Dependencies` heading instead of surfacing beneath the engine's default `### Patch Changes` wrapper.

### Bug Fixes

- `ChangelogTransformer.transformContent` now runs the full `SilkChangesetTransformPreset`, restoring the `AggregateDependencyTablesPlugin` pass that merges duplicate dependency tables.

## 2.0.2

### Dependencies

- [`5ada627`](https://github.com/savvy-web/systems/commit/5ada627c7e8b959036f0a7e1bf9ecaf4978136c8) \| Dependency \| Type \| Action \| From \| To \|
  \| --------------------- \| ---------- \| ------- \| ------ \| ------ \|
  \| @manypkg/get-packages \| dependency \| updated \| ^1.1.3 \| ^3.1.0 \|

## 2.0.1

### Bug Fixes

- [`03356b7`](https://github.com/savvy-web/systems/commit/03356b70bb3fa2a89aa0b931d58377ae4f0f0d77) Upgrade transient semver-effect library to correct side effect issues in bundles.

### Dependencies

- [`03356b7`](https://github.com/savvy-web/systems/commit/03356b70bb3fa2a89aa0b931d58377ae4f0f0d77) \| Dependency \| Type \| Action \| From \| To \|
  \| ----------------- \| ---------- \| ------- \| ------ \| ------ \|
  \| semver-effect \| dependency \| updated \| ^0.3.0 \| ^0.3.1 \|
  \| workspaces-effect \| dependency \| updated \| ^2.0.0 \| ^2.0.1 \|

## 2.0.0

### Breaking Changes

- [`63b3987`](https://github.com/savvy-web/systems/commit/63b39876114f20621540e8b0131b79bcac0a2428) ### `Changesets.DepsRegen` moves to `workspaces-effect`'s point-in-time snapshots

The `Changesets` namespace no longer exports its own git-ref workspace reader. `DepsRegen` now snapshots both sides of a diff through `workspaces-effect`'s `PointInTimeWorkspace` service, which resolves `catalog:`/`workspace:` specifiers per-ref before rows are ever compared.

Removed from `@savvy-web/silk-effects` (`Changesets` namespace):

- `WorkspaceSnapshotReader`, `WorkspaceSnapshotReaderBase`, `WorkspaceSnapshotReaderLive`
- `WorkspaceSnapshot` (type), `WorkspaceSnapshotReaderShape` (type)
- `snapshotFromWorktree`
- `resolveDiffRows`

If you composed `DepsRegenLive` by hand, replace `WorkspaceSnapshotReaderLive` and `CatalogResolverLive` with `PointInTimeWorkspaceLive` (from `workspaces-effect`):

```typescript
// Before
const DepsRegenGroupLive = Changesets.DepsRegenLive.pipe(
  Layer.provide(Changesets.WorkspaceSnapshotReaderLive),
  Layer.provide(CatalogResolverLive.pipe(Layer.provide(LockfileReaderLive))),
  Layer.provide(PublishabilityDetectorLive),
);

// After
const DepsRegenGroupLive = Changesets.DepsRegenLive.pipe(
  Layer.provide(PointInTimeWorkspaceLive.pipe(Layer.provide(WorkspaceLive))),
  Layer.provide(PublishabilityDetectorLive),
  Layer.provide(
    ChangesetConfigLive.pipe(Layer.provide(ChangesetConfigReaderLive)),
  ),
);
```

`gitMergeBase` still exists but relocated from `Changesets.snapshotFromWorktree`'s module to `./utils/git.js` — the public export path (`Changesets.gitMergeBase`) is unchanged.

### Features

- [`63b3987`](https://github.com/savvy-web/systems/commit/63b39876114f20621540e8b0131b79bcac0a2428) ### `DepsRegenDefault` batteries-included layer

`Changesets.DepsRegenDefault` provides the full `DepsRegen` dependency graph with silk's opinionated defaults — point-in-time snapshots, config inspection, and the adaptive publishability detector — leaving only the platform services to supply:

```typescript
import { NodeContext } from "@effect/platform-node";
import { Layer } from "effect";
import { Changesets } from "@savvy-web/silk-effects";

const depsRegen = Changesets.DepsRegenDefault.pipe(
  Layer.provide(NodeContext.layer),
);
```

Note the layer reads git history, so it needs a `CommandExecutor`-capable platform layer (`NodeContext.layer`), not a bare filesystem layer. `DepsRegenLive` is unchanged for callers who inject their own dependencies.

### Refactoring

- [`63b3987`](https://github.com/savvy-web/systems/commit/63b39876114f20621540e8b0131b79bcac0a2428) Routed `DepsRegen` and `ReleasePlanner` file I/O through `@effect/platform`'s `FileSystem` instead of `node:fs` (#205, #144). `ReleasePlanner`'s preview path now uses a `Scope`-managed temp directory that is cleaned up automatically. New `ChangesetIOError` tagged error surfaces changeset file read/write/list/delete failures.

### Dependencies

- [`63b3987`](https://github.com/savvy-web/systems/commit/63b39876114f20621540e8b0131b79bcac0a2428) \| Dependency \| Type \| Action \| From \| To \|
  \| ----------------- \| ---------- \| ------- \| ------ \| ------ \|
  \| workspaces-effect \| dependency \| updated \| ^1.2.0 \| ^2.0.0 \|

### `DepsRegen` error channels and layer requirements changed

- `plan()` now fails with `GitError | WorkspaceDiscoveryError | ChangesetIOError | PointInTimeReadError` (previously `GitError | WorkspaceDiscoveryError`).
- `execute()` now fails with `ChangesetIOError` — it was previously infallible. Write failures are loud; stale-changeset deletion stays skip-and-continue so an interrupted run stays safely re-runnable.
- `DepsRegenLive` drops its `CatalogResolver` and `WorkspaceSnapshotReader` requirements and now requires `PointInTimeWorkspace`, `ChangesetConfig`, and `FileSystem.FileSystem` in addition to `WorkspaceDiscovery` and `PublishabilityDetector`.
- `ReleasePlannerLive` gains a `FileSystem.FileSystem` requirement (its preview path now writes to a scope-managed temp directory instead of `node:fs`).

Any handler that only caught `GitError` needs to add the new tags:

```typescript
program.pipe(
  Effect.catchTags({
    GitError: handleGit,
    GitReadError: handleSnapshot,
    CatalogAssemblyError: handleSnapshot,
    WorkspaceRootNotFoundError: handleSnapshot,
    WorkspaceDiscoveryError: handleDiscovery,
    ChangesetIOError: handleIO,
  }),
);
```

### `listPublishablePackageNames` takes an explicit project root

`Changesets.listPublishablePackageNames(packages, root)` gains a required `root` parameter (the project root containing `.changeset/`), passed through to the publishability detector. Previously each package's own directory was passed, which made the adaptive detector's changeset-config lookup miss and silently classify every package as non-publishable. Pass the same workspace root you give `DepsRegen.plan`.

### Per-ref catalog/workspace specifier resolution before diffing (#208)

The dependency diff behind `savvy changeset deps regen`/`detect` now resolves `catalog:` and `workspace:` specifiers against each ref's own catalogs and package versions *before* comparing them. A package that merely adopts a `catalog:` specifier without its resolved version changing no longer produces a row; a catalog version bump under a stable specifier now correctly produces an updated row showing the concrete `from`/`to` versions.

### Dependency-changeset gating tightened (#209)

A package is now in scope for dependency-changeset regeneration and stale-changeset cleanup when it is `publishable OR privatePackages.version` **and** not on the changeset ignore list — the ignore list wins over an explicit `--package` target. Previously only publishability was considered.

## 1.6.0

### Features

- [`efca0aa`](https://github.com/savvy-web/systems/commit/efca0aa73461e5d769ee1521f99316e64312faa4) Added `Changesets.DepsRegen`, a `plan()`/`execute()` service that owns dependency-changeset regeneration. `plan()` computes the cumulative dependency diff and returns a complete, side-effect-free plan; `execute()` applies it. Along the way it resolves `catalog:`/`workspace:` specifiers to concrete versions (falling back to the raw specifier when a catalog cannot be resolved, so a commit is never blocked) and drops `devDependency` rows, which never reach a consumer.

`ChangesetLinter` now enforces the dependency-table format: `validateContent` runs the remark `DependencyTableFormatRule`, so `savvy changeset check`/`lint` and the `changeset_validate` MCP tool reject a prose `## Dependencies` section — the same check the pre-commit markdownlint CSH005 rule already ran. The dependency-table version pattern is now a single exported `VERSION_RE`, widened to accept `catalog:`/`workspace:`/`npm:` protocol specifiers.

Closes the changeset validator split-brain behind #193, #199, and #151.

### Dependencies

- [`efca0aa`](https://github.com/savvy-web/systems/commit/efca0aa73461e5d769ee1521f99316e64312faa4) \| Dependency \| Type \| Action \| From \| To \|
  \| ------------- \| ---------- \| ------- \| ------ \| ------ \|
  \| jsonc-effect \| dependency \| updated \| ^0.2.1 \| ^0.3.0 \|
  \| semver-effect \| dependency \| updated \| ^0.2.1 \| ^0.3.0 \|
  \| yaml-effect \| dependency \| updated \| ^0.6.0 \| ^0.7.0 \|

## 1.5.2

### Maintenance

- [`8941f4c`](https://github.com/savvy-web/systems/commit/8941f4c8c54f2020d00689269fb16ea05ea94fcb) Coordinated re-release alongside the `@savvy-web/pnpm-plugin-silk` monorepo migration so the package picks up the refreshed `catalog:silkPeers` peer-dependency ranges. Also adds a `LICENSE` file and minor `tsconfig.json` corrections. No runtime behavior changes.

## 1.5.1

### Dependencies

- | [`689a1aa`](https://github.com/savvy-web/systems/commit/689a1aa25f72a4521ff8e21c3fd610862247a0ce) | Dependency | Type | Action | From | To |
  | :-- | :-- | :-- | :-- | :-- | --- |
  | shell-quote | dependency | updated | ^1.8.4 | ^1.9.0 |  |
  | @commitlint/types | devDependency | updated | ^21.0.1 | ^21.1.0 |  |

## 1.5.0

### Features

- [`356ed32`](https://github.com/savvy-web/systems/commit/356ed32ce08bb1e2971e0522ad7db4144cfa8858) The commitlint config types reachable from `CommitlintUserConfig` are now exported flat from the package entry, in addition to the `Commitlint` namespace: `CommitlintPlugin`, `PromptConfig`, `PromptSettings`, `RuleApplicability`, `RuleConfigTuple`, `RuleSeverity`, and `RulesConfig`. This lets a generated `commitlint.config.ts` name them directly for declaration emit.

### Documentation

- [`a0a96ee`](https://github.com/savvy-web/systems/commit/a0a96ee748297ead67590d8ccbc3eaba4f8f0802) Added `@public` release tags across the public surface of all three packages so every exported symbol registers in the generated API model and passes the `ae-missing-release-tag` check. In `github-action-builder`, promoted the `Data.TaggedError` base classes and the `Schema`-derived type sources to `@public` to clear `ae-incompatible-release-tags`. Fixed TSDoc link warnings: unresolvable `{@link}` references (Effect `Context.Tag` service methods, which live in the tag's type argument rather than as class members, plus external symbols) were replaced with backtick code spans, ambiguous references were given member-reference selectors, and the stale `PublishabilityDetector` reference was retargeted to `SilkPublishability`. Removed stray `@packageDocumentation` tags from non-entry modules so only each package entry carries one.

This is a documentation-surface change only — every retagged symbol was already exported, and the build performs no `@internal` trimming, so the shipped type declarations are unchanged.

## 1.4.0

### Features

- [`ec206d3`](https://github.com/savvy-web/systems/commit/ec206d3cb8b0c1687b6e89f0b2a49c866a53fb7f) Adds a Changesets.ReleasePlanner service that drives the genuine changesets
  engine to compute a release plan, render a non-destructive preview of the next
  release, or natively apply a release. Preview runs the real formatter in a
  throwaway directory and reads the result back, so its output matches what ships.

## 1.3.1

### Bug Fixes

- [`df6e04a`](https://github.com/savvy-web/systems/commit/df6e04a39768dc0829a9359c439773d9216847e4) ### commit-quality reminder no longer fires on every prompt

The silk plugin injected the commit-create skill reminder on every `UserPromptSubmit` whose text mentioned a commit-adjacent verb (`commit`, `ship`, `finalize`, and the like). Because the trigger matched any mention — "look at the last commit", "revert that commit" — rather than an intent to create one, the block appeared on analysis, review, and status turns throughout a session and drowned out the turns where a commit was actually being composed.

The blanket `UserPromptSubmit` injection is removed. The commit-create directive is still delivered once per session by the SessionStart orientation block, and the message validation still runs as a just-in-time PreToolUse check on the actual `git commit` and `gh pr create` commands. The now-unused `savvy commit hook user-prompt-submit` subcommand and the `UserPromptSubmitEnvelope` and `userPromptSubmitContext` hook helpers are removed along with it.

- [`df6e04a`](https://github.com/savvy-web/systems/commit/df6e04a39768dc0829a9359c439773d9216847e4) ### markdownlint no longer lints files under `.git/`

The default markdownlint-cli2 config globs `**/*.{md,mdx}`, which swept ad-hoc session files under `.git/` (for example `.git/sdd/*.md`) and flagged them in the pre-commit hook. `**/.git` is now part of the default `ignores` list, so those files are excluded.

`savvy init` also reconciles `ignores` on an existing config now. On the silk preset without `--force` it previously synced only `$schema` and compared `config`, never touching `ignores`, so existing repos could not pick up new default excludes on a plain re-init. It now non-destructively appends any template ignores a repo is missing while preserving user-added entries — these are additive safety-excludes that cannot change a lint verdict, so they apply automatically, unlike `config` rules which stay warn-only.

## 1.3.0

### Bug Fixes

- [`2d7893a`](https://github.com/savvy-web/systems/commit/2d7893afbd2f82324f94a2a70eeeac2ee4b28b89) ### npm and GitHub Packages targets opt into provenance by default

`SilkPublishability.detect` now derives `PublishTarget.provenance` from the target registry: `true` for the npm public registry and GitHub Packages, `false` for JSR and custom registries. Previously every resolved target defaulted to `provenance: false`, so a consumer that gates attestation on the flag — such as the release action — never attested a published tarball and left the provenance column of its release summary empty.

The default is registry-derived rather than keyed to the `npm`/`github` target ids, so a custom target key pointed at `registry.npmjs.org` or `npm.pkg.github.com` also opts in.

## 1.2.0

### Features

- [`71e4948`](https://github.com/savvy-web/systems/commit/71e4948f861424345b0bb44844f7acc0b3d31a80) ### `Lint.POST_COMMIT_HOOK_PATH` export (#122)

A new constant `Lint.POST_COMMIT_HOOK_PATH` is exported from the `Lint` namespace, resolving to `.husky/post-commit`. It holds the conventional path for the savvy-hooks post-commit hygiene script so callers that create or inspect the hook do not need to hard-code the path themselves.

### `ConfigInspector` augments explicit `packages` records (#127)

`Changesets.ConfigInspector` now **augments** an explicit `.changeset/config.json` `packages` record with the remaining release-surface workspace packages detected via `SilkPublishability`, rather than treating the record as a closed allow-list.

Previously, a `packages` record that existed only to annotate one package's `versionFiles` caused every other workspace package to be classified as unmapped during branch analysis. With this fix, all publishable workspace packages appear in the attribution map; packages whose annotation (`additionalScopes`, `versionFiles`, etc.) comes entirely from the config record retain their annotation, while unannotated packages are added with default attribution.

### Markdownlint template ignores test-fixture directories (#123)

The generated `.markdownlint-cli2.jsonc` template now adds `**/__test__/**/fixtures/**` and `**/__fixtures__/**` to its `ignores` list. This brings the markdownlint handler into parity with the Yaml, Biome, and PackageJson handlers, which already excluded these paths.

The template's `MD025` rule is now configured as `{ "front_matter_title": "" }` (previously `true`), matching the `MD024: { "siblings_only": true }` rule it already carried. A regenerated config now allows sibling duplicate headings and treats front-matter titles as `H1`s consistently.

## 1.1.0

### Features

- [`5242460`](https://github.com/savvy-web/systems/commit/524246022b19465fad0e7a52de021b9804b1c37b) Exposes the changeset resolved-output result types as Effect `Schema`, so downstream tools can validate them and generate schemas from a single source of truth. New exports from the `Changesets` namespace: `BranchAnalysisSchema`, `BranchFileEntrySchema`, `FileStatusSchema`, `InspectedConfigSchema`, `ResolvedPackageScopeSchema`, `ResolvedVersionFileSchema`, `ClassificationSchema`, and `ClassificationReasonSchema`. The existing `BranchAnalysis`, `InspectedConfig`, and related types are now derived from these schemas, so their shape is unchanged.

### Bug Fixes

- [`5242460`](https://github.com/savvy-web/systems/commit/524246022b19465fad0e7a52de021b9804b1c37b) `ConfigInspector` now attributes changed files to workspace packages even when `.changeset/config.json` declares no explicit `packages` record. It falls back to the discovered workspace packages that are a release surface — those whose `publishConfig` resolves to publish targets — so single-root repos and monorepos with a non-root package directory get correct attribution instead of an empty result. A private package with no `publishConfig` is correctly excluded, and packages in the `ignore` list remain valid changeset targets.
- `silk/body-no-markdown` no longer flags double-underscore identifiers such as `__PACKAGE_VERSION__` as bold. Bold is now detected only in its asterisk form, so identifier tokens written in commit bodies are accepted.

### Dependencies

- | [`e6e3ee4`](https://github.com/savvy-web/systems/commit/e6e3ee464b9e5ae56e45acbf03b583e1bc11d7c3) | Dependency | Type | Action | From | To |
  | :-- | :-- | :-- | :-- | :-- | --- |
  | tinyglobby | dependency | updated | ^0.2.16 | ^0.2.17 |  |

## 1.0.1

### Dependencies

- | [`c96306d`](https://github.com/savvy-web/systems/commit/c96306d0a7c09b4263dd02358d2dc60ede84ef99) | Dependency | Type | Action | From | To |
  | :-- | :-- | :-- | :-- | :-- | --- |
  | sort-package-json | dependency | updated | ^3.6.1 | ^4.0.0 |  |
  | workspaces-effect | dependency | updated | ^1.1.0 | ^1.2.0 |  |

## 1.0.0

### Breaking Changes

- [`8543348`](https://github.com/savvy-web/systems/commit/85433481b31cfa35ddfe2669dc6217efde327b9e) ### Publish-target resolution is binding-driven and Record-map only

`SilkPublishability` no longer understands the legacy array form of `publishConfig.targets` — declare targets as the keyed Record-map (`{ npm: true, github: true, … }`). Target resolution now matches the `@savvy-web/bundler` prod layout:

- `SilkPublishability.detect(pkgName, raw, binding)` takes a third argument: the parsed `dist/prod/targets.json` binding (or `null` before the prod build). With a binding it emits one `PublishTarget` per resolved registry target, with `directory` set to the bound group's `dist/prod/<group>/pkg` dir. `npm: true` + `github: true` collapse into one scoped-name byte group deployed to both registries (two targets, one directory). Without a binding it emits one count-accurate placeholder per declared key.
- `access` comes from top-level `publishConfig.access` (default `public`); per-target `access`/`provenance`/`directory` and string shorthands are removed (`provenance` defaults `false`).
- New public API: `readTargetsBinding(fs, pkgPath)` and the binding types `TargetsBinding` / `TargetBinding` / `TargetGroupBinding`. Removed `RawTargetSpec`, replaced by `RawTargetObject` / `RawTargetValue` / `RawPublishTargets`.
- Both `PublishabilityDetector` layers and `SilkWorkspaceAnalyzer` thread the binding through.

### Features

- [`8543348`](https://github.com/savvy-web/systems/commit/85433481b31cfa35ddfe2669dc6217efde327b9e) Adds the `Turbo` read-only Turborepo inspection namespace (`TurboInspector` + `TurboDigest` exposing `diagnoseCache`/`taskGraph`/`affected`, all `--dry`).

### Build System

- [`8543348`](https://github.com/savvy-web/systems/commit/85433481b31cfa35ddfe2669dc6217efde327b9e) Now built with `@savvy-web/bundler`.

## 0.6.1

### Other

- [`6511053`](https://github.com/savvy-web/systems/commit/651105346f97d6e486106c4a2f992e0b2cbbac0f) Upgrades to pnpm v11 deployments

## 0.6.0

### Features

- [`210a7fd`](https://github.com/savvy-web/systems/commit/210a7fd0bb22c7175276f9b72ddd35bc518573a5) ### Changesets namespace

Adds a `Changesets` namespace export with the full changeset tooling logic extracted from the standalone `@savvy-web/changesets` package. Consumers can import changeset validation, changelog generation, dependency-table utilities, remark pipeline plugins, markdownlint custom rules, and Effect-based services (`ConfigInspector`, `BranchAnalyzer`, `ChangelogService`) directly from `@savvy-web/silk-effects`.

```typescript
import { Changesets } from "@savvy-web/silk-effects";

// Changelog formatter
const { getReleaseLine, getDependencyReleaseLine } = Changesets.Changelog;

// Linter API
const result = await Changesets.Linter.lint(changesetContent);

// Remark pipeline presets
const output = await Changesets.Remark.transform(markdown);
```

### Bug Fixes

- [`210a7fd`](https://github.com/savvy-web/systems/commit/210a7fd0bb22c7175276f9b72ddd35bc518573a5) `SilkWorkspaceAnalyzer.analyze(root)` now passes `root` through to `WorkspaceDiscovery.listPackages()`. Previously the call omitted `root`, causing package discovery to resolve from the process working directory rather than the requested workspace root. Topological sort falls back to discovery order when the sort was built against a different root (e.g. in tests).

### Commitlint namespace

Adds a `Commitlint` namespace export carrying the hook, formatter, config factory, prompt configuration, and detection utilities that back the Silk commitlint integration. Includes the Claude Code hook diagnostics (branch, DCO, open-issues, signing), the custom rules engine, and the silent-logger shim.

```typescript
import { Commitlint } from "@savvy-web/silk-effects";

// Config factory
const config = Commitlint.Config.factory({ scopes: ["feat", "fix"] });

// Formatter
const formatted = Commitlint.Formatter.format(results);
```

### Lint namespace

Adds a `Lint` namespace export with workspace-aware Biome, Markdown, TypeScript, YAML, and shell-script lint handler logic, plus the `createConfig` preset builder and workspace-discovery utilities.

```typescript
import { Lint } from "@savvy-web/silk-effects";

// Create a lint preset config
const config = Lint.Config.createConfig({ preset: "strict" });
```

### Dual-format build

The package now ships both ESM and CJS bundles. The CJS build allows tools with CommonJS loaders — such as `markdownlint-cli2`'s custom-rule loader — to `require()` the markdownlint rules directly from `@savvy-web/silk-effects`.

## 0.5.0

### Features

- [`1321cc8`](https://github.com/savvy-web/systems/commit/1321cc8965d0c24bccf5fc783f0bee7934227b16) ### `ManagedSection.syncMany` — ordered multi-section sync

`ManagedSection.syncMany(path, blocks)` (and its data-last form `syncMany(blocks)(path)`) accepts an ordered array of `SectionBlock` descriptors and ensures every section exists with its given content in declared relative order. Existing sections are updated in place; missing sections are inserted adjacent to their declared sibling. Section order is normalized on each call, user content and unrelated tool sections are preserved, and the operation is idempotent. Returns one `SyncResult` (`Created` / `Updated` / `Unchanged`) per input block, in input order.

```typescript
import { Effect } from "effect";
import {
  ManagedSection,
  SavvyBaseSection,
  savvyBasePreamble,
  savvyToolSection,
} from "@savvy-web/silk-effects";

const program = Effect.gen(function* () {
  const sections = yield* ManagedSection;
  return yield* sections.syncMany(".husky/pre-commit", [
    SavvyBaseSection.block(savvyBasePreamble()),
    savvyToolSection(
      "savvy-lint",
      'lint-staged --config "$ROOT/lib/configs/lint-staged.config.ts"',
    ),
  ]);
});
// result: [SyncResult.Created, SyncResult.Created]
```

### `ManagedSection.remove` — section removal

`ManagedSection.remove(path, definition)` (and its data-last form `remove(definition)(path)`) removes a managed section's full marker span from the file and collapses the leftover blank line. Returns `true` when a section was removed, `false` when the section is absent or the file does not exist. Useful for migrating renamed sections.

```typescript
const program = Effect.gen(function* () {
  const sections = yield* ManagedSection;
  return yield* sections.remove(".husky/pre-commit", OldSection);
});
// result: true (a section was removed) | false (absent or file missing)
```

### `SavvySections` — shared husky-hook shell helpers

New helpers, exported from the package root, provide composable primitives for building multi-section husky hooks:

- `SavvyBaseSection` + `savvyBasePreamble()` — a package-manager detection preamble that sets `ROOT`, `in_ci`, `PM`, and `pm_exec` shell variables.
- `SavvyHooksSection` + `savvyHooksHygiene()` — a self-guarded repo hygiene section (runs only outside CI).
- `savvyToolSection(toolName, command)` — builds an `in_ci || pm_exec <command>` tool-execution section for any named tool.

Together these let consumer CLIs compose multiple ordered managed sections per hook file and migrate renamed sections cleanly.

```typescript
import {
  SavvyBaseSection,
  savvyBasePreamble,
  savvyToolSection,
} from "@savvy-web/silk-effects";

// savvyToolSection needs a savvy-base section ahead of it in the same hook so
// `in_ci` / `pm_exec` are defined — pass both to syncMany in order.
const blocks = [
  SavvyBaseSection.block(savvyBasePreamble()),
  savvyToolSection(
    "savvy-lint",
    'lint-staged --config "$ROOT/lib/configs/lint-staged.config.ts"',
  ),
];
```

## 0.4.1

### Dependencies

- | [`846ab73`](https://github.com/savvy-web/systems/commit/846ab73ee6d7dba52822cd7d346fa0c2b66156da) | Dependency | Type | Action | From | To |
  | :-- | :-- | :-- | :-- | :-- | --- |
  | workspaces-effect | dependency | updated | ^1.0.0 | ^1.1.0 |  |
  | @savvy-web/rslib-builder | devDependency | updated | ^0.20.4 | ^0.20.6 |  |

## 0.4.0

### Minor Changes

- [`30f6764`](https://github.com/savvy-web/systems/commit/30f6764ead0350128471d09721c4d5df15addb6c) Standardize publishability on workspaces-effect's `PublishTarget` + `PublishabilityDetector` Tag. Adds `SilkPublishability` (the silk `detect` rule plus `expandShorthand`/`resolveTargetAccess` helpers and `resolveTargets`/`listPublishable` resolvers, all as static members), `SilkPublishabilityDetectorLive`, `PublishabilityDetectorAdaptiveLive` (ignore-aware silk/vanilla/none dispatch over the `PublishabilityDetector` Tag), and a `ChangesetConfig` accessor service (`mode`/`versionPrivate`/`ignorePatterns`/`isIgnored`/`fixed`, plus the static `ChangesetConfig.matches` ignore matcher). `SilkWorkspaceAnalyzer` now emits `PublishTarget` and honors `@scope/*` wildcard changeset-ignore patterns.

**Breaking:** removes the bespoke `SilkPublishabilityPlugin`, `TargetResolver`, the `PublishabilitySchemas` exports (`PublishTarget`/`ResolvedTarget`/`PublishProtocol`/`PublishTargetObject`/`PublishTargetShorthand`/`AuthStrategy`), `TargetResolutionError`, and `PublishConfigError`. The changeset-config schema types `ChangesetConfig`/`SilkChangesetConfig` are renamed to `ChangesetConfigFile`/`SilkChangesetConfigFile` — the `ChangesetConfig` name is now the accessor service. `auth`/`tokenEnv` resolution moves consumer-side.

## 0.3.0

### Features

- [`820494f`](https://github.com/savvy-web/systems/commit/820494f2fd61abb45f3a611462221b7886aac42f) Added `SilkWorkspaceAnalyzer` service — composite service that analyzes a workspace root and produces a complete `WorkspaceAnalysis` result. Discovers workspaces via `workspaces-effect`, detects publishability with Silk multi-target support, reads changeset config, computes versioning strategy, and determines release status per workspace.
- Added `AnalyzedWorkspace` and `WorkspaceAnalysis` — `Schema.TaggedClass` data types with instance methods for workspace queries, target lookups, group membership, and filtered views. Includes `Equal`/`Hash` support and `Pretty` printing.
- Added `SilkPublishConfig` schema — extends the upstream `PublishConfig` from `workspaces-effect` with a Silk `targets` field for multi-registry publishing.
- Extended `ChangesetConfig` to cover the full `@changesets/config@3.1.1` specification, including `privatePackages`, `snapshot`, `prettier`, `changedFilePatterns`, and `bumpVersionsWithWorkspaceProtocolOnly`.

### Tests

- [`820494f`](https://github.com/savvy-web/systems/commit/820494f2fd61abb45f3a611462221b7886aac42f) Added 100+ fixture files across standalone, pnpm, npm, yarn, and bun workspace configurations, with 29 integration tests that exercise the full `SilkWorkspaceAnalyzer` pipeline against real filesystem reads.
- `AnalyzedWorkspace` and `WorkspaceAnalysis` include property-based test coverage via `fast-check`.

### Maintenance

- [`820494f`](https://github.com/savvy-web/systems/commit/820494f2fd61abb45f3a611462221b7886aac42f) Migrated all co-located unit tests from `src/` to `__test__/` for consistent `vitest` auto-discovery.

## 0.2.2

### Bug Fixes

- [`b65d3d2`](https://github.com/savvy-web/systems/commit/b65d3d26fb9da4474b9e39225d8c4b85d35e6eac) ### Fix ManagedSection markers missing newline separators from content

BEGIN/END markers were concatenated directly with managed content, producing malformed output where markers and content appeared on the same line. The service now ensures markers are always on their own lines and handles boundary newlines transparently on read/write round-trips.

## 0.2.1

### Bug Fixes

- [`31824c1`](https://github.com/savvy-web/systems/commit/31824c15a013cf5ce13462c4dfc223785f9e893e) Bumps workspaces-effect dependency for parsing issue fix

## 0.2.0

### Features

- [`0da7c1e`](https://github.com/savvy-web/systems/commit/0da7c1e04fa60ad6745d3dbabf9af9a5b68d780d) ### SectionDefinition and SectionBlock value objects

Introduces `SectionDefinition` and `ShellSectionDefinition` as `Schema.TaggedClass` value objects that declare the identity of a managed section type. `SectionDefinition` compares on `toolName` + `commentStyle` via `Equal`/`Hash`. `ShellSectionDefinition` is a convenience subtype that hardcodes `commentStyle` to `"#"`.

`SectionBlock` is the complementary value object holding the content between a pair of managed section markers. Equality is normalized (trimmed, whitespace-collapsed), so cosmetic whitespace differences do not produce spurious diffs.

Both classes expose a dual API (`Fn.dual`) so methods can be used data-first or data-last in a pipeline:

```typescript
import { SectionDefinition, SectionBlock } from "@savvy-web/silk-effects";

const def = new SectionDefinition({ toolName: "silk", commentStyle: "#" });

// Data-first
const block = def.block("\nexport FOO=bar\n");

// Dual static — data-last for pipe composition
const withValidation = SectionDefinition.withValidation((block) =>
  block.content.includes("FOO"),
)(def);
```

### SectionDiff, SyncResult, and CheckResult tagged enums

Three `Data.TaggedEnum` types capture the outcomes of section operations:

- `SectionDiff` — `Unchanged` or `Changed({ added, removed })` from comparing two `SectionBlock` values
- `SyncResult` — `Created`, `Updated({ diff })`, or `Unchanged` from a write-if-changed operation
- `CheckResult` — `Found({ isUpToDate, diff })` or `NotFound` from a read-only comparison

### ManagedSection service redesigned with sync/check/dual API

`ManagedSection` is a fully redesigned `Context.Tag` service backed by `@effect/platform` `FileSystem`. The previous hook-style API is replaced with five operations, all using the dual pattern:

| Method | Takes | Returns |
| :-- | :-- | :-- |
| `read` | `SectionDefinition` | `SectionBlock \| null` |
| `isManaged` | `SectionDefinition` | `boolean` |
| `write` | `SectionBlock` | `void` |
| `sync` | `SectionBlock` | `SyncResult` |
| `check` | `SectionBlock` | `CheckResult` |

`sync` writes only when content has changed and returns a typed result describing what happened. `check` is read-only and reports staleness without writing.

```typescript
import {
  ManagedSection,
  ManagedSectionLive,
  SectionBlock,
} from "@savvy-web/silk-effects";
import { NodeContext } from "@effect/platform-node";
import { Effect, Layer } from "effect";

const block = SectionBlock.make({
  toolName: "silk",
  commentStyle: "#",
  content: "\nexport FOO=bar\n",
});

const program = Effect.gen(function* () {
  const ms = yield* ManagedSection;
  const result = yield* ms.sync(".env.local", block);
  // result is SyncResult.Created | SyncResult.Updated | SyncResult.Unchanged
});

Effect.runPromise(
  program.pipe(
    Effect.provide(ManagedSectionLive),
    Effect.provide(NodeContext.layer),
  ),
);
```

### ToolDiscovery service

New `ToolDiscovery` `Context.Tag` service that locates CLI tools globally (PATH) or locally (via the detected package manager), extracts versions, enforces source and version constraints, and caches results by tool name.

Three resolution methods:

- `resolve(definition)` — returns `ResolvedTool` or `ToolResolutionError`
- `require(definition, message?)` — like `resolve` but maps failures to `ToolNotFoundError`
- `isAvailable(definition)` — quick boolean availability check, no caching

Resolution behavior is controlled by three tagged-enum policies on `ToolDefinition`:

- `VersionExtractor` — `Flag({ flag, parse? })`, `Json({ flag, path })`, or `None`
- `ResolutionPolicy` — `Report`, `PreferLocal`, `PreferGlobal`, or `RequireMatch`
- `SourceRequirement` — `Any`, `OnlyLocal`, `OnlyGlobal`, or `Both`

```typescript
import {
  ToolDiscovery,
  ToolDiscoveryLive,
  ToolDefinition,
  ResolutionPolicy,
} from "@savvy-web/silk-effects";
import { NodeContext } from "@effect/platform-node";
import { Effect } from "effect";

const biome = ToolDefinition.make({
  name: "biome",
  policy: ResolutionPolicy.PreferLocal(),
});

const program = Effect.gen(function* () {
  const td = yield* ToolDiscovery;
  const tool = yield* td.require(biome);
  // tool.exec("check", "--write") returns a ToolCommand
  return yield* tool.exec("check", "--write").string();
}).pipe(Effect.provide(ToolDiscoveryLive), Effect.provide(NodeContext.layer));
```

### ResolvedTool and ToolCommand

`ResolvedTool` is the `Schema.TaggedClass` value returned by `ToolDiscovery`. It carries the resolved source, versions, and package manager, and exposes two command-building methods:

- `exec(...args)` — runs the tool through the local package manager (`pnpm exec`, `npx --no`, etc.) or directly if global
- `dlx(...args)` — runs the tool via the package manager's dlx/npx equivalent without requiring a local install

Both return a `ToolCommand`, a thin wrapper around `@effect/platform` `Command` with instance-method ergonomics (`cmd.string()`, `cmd.lines()`, `cmd.exitCode()`, `cmd.stream()`, `cmd.env()`, `cmd.workingDirectory()`, `cmd.stdin()`).

### Module restructure — single root export, role-based layout

The sub-path exports (`/biome`, `/config`, `/hooks`, `/publish`, `/tags`, `/versioning`) have been removed. All public APIs are now available from the single root import:

```typescript
// Before (v0.1.x)
import { ManagedSection } from "@savvy-web/silk-effects/hooks";
import { TagStrategy } from "@savvy-web/silk-effects/tags";

// After (v0.2.0+)
import { ManagedSection, TagStrategy } from "@savvy-web/silk-effects";
```

Source files are reorganized into four role-based folders: `errors/`, `schemas/`, `services/`, and `utils/`. Unit tests are co-located with their source file.

## 0.1.0

### Features

- [`d553939`](https://github.com/savvy-web/systems/commit/d5539392f70a56ada8b035313fa2d11c98fa5bde) Introduces `@savvy-web/silk-effects`, a platform-agnostic Effect library that consolidates shared Silk Suite conventions into a single package consumed across the ecosystem. The library is built on `@effect/platform` and requires `effect` as a peer dependency -- consumers supply their own platform layer.

### Publish -- Multi-Registry Target Resolution

The `./publish` module resolves raw publish-target values into fully-normalized `ResolvedTarget` records. Supported input forms are the shorthand strings `"npm"`, `"github"`, and `"jsr"`, arbitrary `https://` registry URLs, and structured `PublishTargetObject` values. Auth strategy (`oidc` vs `token`) and token environment variable names are derived automatically from the registry URL.

The module also ships `SilkPublishabilityPlugin`, a plugin for `workspaces-effect` that detects whether a workspace package is publishable by inspecting `publishConfig.access` and `private` fields.

```typescript
import {
  TargetResolver,
  TargetResolverLive,
} from "@savvy-web/silk-effects/publish";

const targets = await Effect.runPromise(
  Effect.gen(function* () {
    const resolver = yield* TargetResolver;
    return yield* resolver.resolve(["npm", "github"]);
  }).pipe(Effect.provide(TargetResolverLive)),
);
```

### Versioning -- Changeset Config Reading and Strategy Detection

The `./versioning` module reads `.changeset/config.json` files via `ChangesetConfigReader` and detects whether the config uses Silk-specific extensions (`SilkChangesetConfig`). `VersioningStrategy` maps the config to one of three strategy types: `"single"` (one package), `"fixed-group"` (changesets `fixed` array present), or `"independent"`.

### Tags -- Git Tag Format Determination

The `./tags` module provides `TagStrategy`, which determines whether a repository should use single version tags (`1.2.3`) or scoped package tags (`@scope/pkg@1.2.3`) based on the workspace layout and versioning strategy. The `TagStrategyType` union (`"single" | "scoped"`) is exported for consumers that need to branch on the result.

### Hooks -- Managed Section Pattern for Tool-Owned File Regions

The `./hooks` module implements the managed section pattern: tool-owned regions delimited by `BEGIN {TOOL_NAME} MANAGED SECTION` / `END {TOOL_NAME} MANAGED SECTION` markers inside user-editable files. `ManagedSection` exposes `read`, `write`, `update`, and `isManaged` operations that preserve everything outside the markers while replacing managed content. Comment style (`"#"` or `"//"`) is configurable.

### Config -- Config File Discovery with `lib/configs/` Priority

The `./config` module provides `ConfigDiscovery`, which locates config files using a two-level search. When a `lib/configs/` directory contains the target file, it takes priority over the repo root -- the Silk convention for centralizing shared configs in a workspace. The resolved `ConfigLocation` includes both the file path and the `ConfigSource` (`"lib" | "root"`).

### Biome -- `$schema` URL Synchronization

The `./biome` module provides `BiomeSchemaSync`, which scans `biome.json` and `biome.jsonc` files in the working directory and updates their `$schema` field to point to the canonical versioned URL for the target Biome release. `BiomeSyncResult` reports each file as `updated`, `current`, or `skipped`.

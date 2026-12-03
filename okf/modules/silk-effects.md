---
type: Module
title: silk-effects
description: L2 engine of the Silk package graph — the shared, platform-agnostic Effect library holding Silk's policy and the business logic of six dev-tooling namespaces.
x-okfit-kind: package
resource: ../../packages/silk-effects
status: stable
tags: [architecture]
sources:
  - id: arch
    resource: ../../packages/silk-effects/src
  - id: changesets
    resource: ../../packages/silk-effects/src/changesets
  - id: commitlint
    resource: ../../packages/silk-effects/src/commitlint
  - id: lint
    resource: ../../packages/silk-effects/src/lint
  - id: turbo
    resource: ../../packages/silk-effects/src/turbo
  - id: repos
    resource: ../../packages/silk-effects/src/repos
  - id: workspace-analysis
    resource: ../../packages/silk-effects/src/services
generated:
  by: okfit/claude-code
  at: 2026-12-03T07:39:52Z
x-okfit-integrity:
  generated:
    body: b2ab7a31ce01c506
  verified:
    by: human:spencer
    at: 2026-12-03T07:39:52Z
    content: e2648e6b37c5444c
verified:
  - by: human:spencer
    at: 2026-11-10T15:59:50Z
  - by: human:spencer
    at: 2026-11-10T21:24:50Z
  - by: human:spencer
    at: 2026-11-12T03:50:40Z
  - by: human:spencer
    at: 2026-11-25T19:23:10Z
  - by: human:spencer
    at: 2026-12-02T17:44:26Z
  - by: human:spencer
    at: 2026-12-03T07:39:52Z
---

# silk-effects

## Boundary

`@savvy-web/silk-effects` (`packages/silk-effects`) is the platform-agnostic Effect library holding the Silk Suite's *policy*: publishability rules, workspace analysis, changeset configuration, the shared husky-hook shells, and the business logic of the dev-tooling namespaces. It is the engine (L2) of the package layering — the one library every front end above it imports: [`cli`](cli.md), [`mcp`](mcp.md), `changelog`, and `silk` — and same-layer packages never reference each other, which is what forces every piece of shared logic to live here. Below it sits [`silk-core`](silk-core.md) (L1), the platform-free domain model this package depends on and re-exports.[^arch]

Two seams govern the package. Policy versus mechanism: generic mechanisms — versioning and tag classification, CLI tool discovery, the managed-section engine, the GitHub issue-reference grammar — live in the `@effected/*` kit; silk-effects layers Silk opinion over them and re-exports nothing from the kit. Engine versus host: shared code here reads nothing from `process`; the `lint/` and `commitlint/` directories are the sole exception, because they are host adapters invoked by lint-staged, markdownlint-cli2, and commitlint — foreign host processes that supply no context.[^arch]

## Owner

Bound by [package-layering](../conventions/package-layering.md) and [effect-v4-code-style](../conventions/effect-v4-code-style.md); shaped by [kit-effect-peers-via-catalog](../decisions/kit-effect-peers-via-catalog.md) and [carrier-pattern-package-graph](../decisions/carrier-pattern-package-graph.md).

## Export surface

All public API ships from the package root (`"."`); there are no sub-path exports. `src/index.ts` is the authoritative listing: six namespaces (`Changesets`, `Commitlint`, `Lint`, `PrBody`, `Repos`, `Turbo`) via `export * as`, plus flat-exported errors, schemas, and services. The errors, schemas, and `PrBody` are re-exported `from "@savvy-web/silk-core"` under the same names and the same type-only/value split, so the surface is byte-for-byte what it was before the L1 extraction.[^arch]

A flat-exported type carries its full type closure flat — the build's API Extractor pass fails on forgotten exports. Nothing is re-exported from `@effected/*`: consumers import kit types (`ManagedSection`, `VersioningStrategy`, `ToolDiscovery`, etc.) from their kit packages directly and declare those dependencies themselves.[^arch]

## What silk-core owns instead

[`silk-core`](silk-core.md) holds everything from this package that needs no platform: the five `errors/` classes, the six `schemas/` value objects, the whole `pr-body/` contract, and `trimTrailingSlashes`. silk-effects declares it as a `workspace:*` dependency and re-exports it (except `trimTrailingSlashes`, never public here). Cross-package `{@link}`s are written as backticks in both directions because API Extractor cannot resolve a link through a re-export.[^arch]

## Service pattern

Every service is a `Context.Service` class with a companion exported `*Shape` interface. The `layer` static carries an explicit `Layer.Layer<Service, Error, Requirements>` annotation — an accidentally added requirement is a type error, not a silently wider consumer graph — and passes `this`, never the class's own name, as the constructor's first argument (the class name is in its temporal dead zone at that point and throws at import time).[^arch] Errors are `Data.TaggedError` classes with a `message` getter; serialisable value objects are `Schema.Class`/`Schema.TaggedClass`; non-serialisable values with function-valued fields are plain classes with a private constructor and a static `make()`; discriminated unions that never round-trip through Schema use `Data.taggedEnum`.[^arch]

## Namespaces

### Changesets

`Changesets` (`src/changesets/`, `export * as Changesets`) holds the business logic of the former `@savvy-web/changesets` package: the changeset transformer and linter, the changelog renderer, the kit-based changelog transforms (on `@effected/markdown`), the changeset lint rules, and the services that inspect config, plan releases, and regenerate dependency changesets. It runs the genuine changesets **v3 engine** at runtime.[^changesets]

- **`ConfigInspector`** resolves `.changeset/config.json` into package scopes and classifies file paths against them, with a release-surface fallback built from `SilkPublishability.detect` when no explicit `packages` record exists, and fixed attribution precedence (directory containment deepest-first, then `additionalScopes`, `versionFiles`, then root-as-package).[^changesets]
- **`ReleasePlanner`** backs `plan`, `preview`, and `apply` with the real `@changesets/get-release-plan` + `@changesets/apply-release-plan` machinery. `apply` is the destructive native release `savvy changeset version` runs — no `changeset` binary shell-out — and is deliberately not exposed over MCP; only `preview` is.[^changesets] `apply` also takes an optional `onStep` callback, called with each completed `ApplyStep` (exported as `Changesets.ApplyStep`) as it lands, so `savvy changeset version` reports progress that survives a later failure. Both take an optional `snapshot: SnapshotOptions` (`tag`, `useCalculatedVersion`, `prereleaseTemplate`, `commit`; exported as `Changesets.SnapshotOptions`) for `changeset version --snapshot` parity with the CLI 3.0.3 `version.mjs`: per-call overrides of `config.snapshot`, CHANGELOGs still written and changesets consumed, internal non-`workspace:*` ranges pinned exactly by the engine — the path silk-release-action's snapshot publish phase drives. Because `getReleasePlan` has no snapshot parameter, the snapshot path builds its plan from `@changesets/read` + `@changesets/pre` + `@changesets/assemble-release-plan` directly (the non-snapshot path still uses `getReleasePlan`); pre mode and template placeholders without values fail typed as `ReleasePlanError`. An empty `tag` is normalized to the bare flag, since `applyReleasePlan` reads `""` as not-a-snapshot and would write caret ranges.[^changesets]
- **`VersionFiles`** patches version files with format-preserving minimal edits through `@effected/jsonc`'s `modify` + `applyEdits`; never a `JSON.parse`/`JSON.stringify` round-trip.[^changesets]
- **`DepsRegen`** (`plan`/`execute`) computes and applies the cumulative dependency-changeset diff between two workspace snapshots (merge-base→worktree by default), cross-seeding catalogs between the two sides so a config-dependency hook injection cannot masquerade as a version change. Since `@effected/workspaces` 0.24.0, `WorkspaceSnapshots.at(ref)` replays each ref's *declared* config-dependency version — resolved from the live `node_modules/.pnpm-config` copy when its version matches, else the local pnpm store's `links/<name>/<version>/…` tree, else a typed `CatalogAssemblyError` — so a hook-only catalog (`catalog:*:peers`) that moved between the refs now produces its `peerDependency` rows. `plan()` fails with a typed `HookReplayError` when a ref's `pnpm-workspace.yaml` declares `configDependencies` its snapshot's `hookReplays` record does not carry at the declared version: the guard against a non-replaying `ConfigDependencyHooks` layer being wired in, which was the silent-omission failure of savvy-web/systems#674. Pure-dependency changesets are written to a stable package-derived filename (`<scope>-<name>-deps.md`, unscoped `<name>-deps.md`, via `depsChangesetFilename`) so a no-op regen produces no file churn (savvy-web/systems#673); detection still classifies a changeset as pure by content, never by name. `execute` takes an optional `onStep` callback, called with each `RegenStep` (`Written`/`Deleted`, exported as `Changesets.RegenStep`) right after it reaches disk — a tolerated delete failure fires nothing — so the CLI prints per completed step. `DepsRegen.layer` is the injection seam; `DepsRegenDefault` is the batteries-included composition.[^changesets]
- **The `DepsRegen` write-target rule** decides which file a package's rows land in. The stable path is written when it is free: absent, or a pure dependency changeset for the same package authored on this branch, which a re-run overwrites in place. When the stable path holds a pending pure dependency changeset for the same package that was committed at the merge base (an earlier, merged-but-unreleased regen), the run MERGES into it rather than writing a sibling (savvy-web/systems#932). Rows are keyed by dependency and type: a merged row keeps the pending file's From (what the last release depended on) and takes this branch's To, and a row whose From equals its To is dropped. The bump is the largest of the merge-base file's, the working copy's and `patch`. The composition is always built against the file as committed at the merge base, never the working copy, so a re-run does not compose with its own earlier output. A composition that comes out empty deletes the file, and that is the only case in which a run deletes a merge-base file. Everything else at the stable path is skipped to the first free `…-deps-2.md`/`-3.md` sibling and never overwritten: a prose or mixed changeset, another package's file, a name already claimed in the plan, or a merge-base file whose table cannot be parsed (or that the working copy has turned prose or mixed). The plan's write entries carry an optional `merge` key (`RegenMerge`/`RegenMergeSchema`, public: the composed `rows` and the merged `bump`), while each entry's `diff` stays the branch's own merge-base→HEAD diff, which `deps detect` reads. Known gap: an older `-deps-2.md` already on main beside the stable file is not folded in.[^changesets]
- **Changelog rendering** carries no commit-link prefixes (squash-merge workflows make per-changeset commit links point at squash commits) and is AST-native: `renderSectionNode` decides on markdown node type, never string prefixes. Changeset-less releases render a `### Maintenance` note via the pure `deriveMaintenanceReason`.[^changesets]
- **The five `CSH00x` rules exist once.** Each is a single `@effected/markdown-lint` `LintRule` under `src/changesets/lint/`, collected in reporting order as `CHANGESET_RULES`. Two hosts run the same definitions: `ChangesetLinter` (behind `savvy changeset lint`/`check`/`validate-file` and the MCP `changeset_validate` tool) runs them through `@effected/changesets/lint`'s `ChangesetLint.lint`, and `src/changesets/markdownlint/index.ts` (behind `@savvy-web/silk/changesets/markdownlint`) exports each through `MarkdownlintAdapter.rule` under the same rule names, ids, named exports and default array as before, so markdownlint-cli2 and the editor extension report what the CLI reports, on the same lines. The `## Dependencies` table checks share one scanner (`scanDependencySection`) and one parser (`parseDependencyTable`, which also owns the readable CSH005 row messages and the `VERSION_RE` check); CSH005 findings anchor at the table, not the row.[^changesets]
- **`ChangesetLinter` also lints the front matter**, with the kit's rules: CF001 `changeset-front-matter` (a YAML block, a mapping when not empty — a file with no front matter fails), CF002 `changeset-package-name`, CF003 `changeset-release-type`, and CF004 `changeset-known-package`, which runs only when the caller passes the workspace's names through the optional `ChangesetLinterOptions` (`{ packages }`) argument on `validateContent`/`validateFile`/`validate`. The CLI and MCP front ends pass them from `WorkspaceDiscovery` and skip CF004 when discovery is unavailable or fails.[^changesets]

### Commitlint

`Commitlint` (`src/commitlint/`, `export * as Commitlint`) holds the config factory and its custom `silk/*` rules, DCO and scope detection, the formatter, the commitizen prompt adapter, and the Claude Code hook logic that `savvy commit hook` runs over an agent's `git commit`/`gh pr` invocations.[^commitlint]

Each rule under `hook/rules/` is an independent `Rule` with its own severity — nothing here composes them into a fixed pipeline. The caller (`savvy commit hook pre-commit-message`) decides which subset runs against which document kind: commit-body rules apply only to a real commit message, while `plan-leakage` and `closes-trailer` apply to both a commit message and a PR body.[^commitlint] `closes-trailer` matches the whole reference list on a trailer line through the kit's `parseClosingLists` — strictly whole-line, all nine GitHub closing tenses count. See [issue-reference-grammar](../interfaces/issue-reference-grammar.md).[^commitlint]

`verbosity`'s exported thresholds encode the plugin's authored commit shape, not a generic style opinion — see [commit-and-pr-messages](../conventions/commit-and-pr-messages.md).[^commitlint]

### Lint

`Lint` (`src/lint/`, `export * as Lint`) holds the business logic of the former `@savvy-web/lint-staged` package: one handler per file kind (`Biome`, `Markdown`, `PackageJson`, `PnpmWorkspace`, `ShellScripts`, `TextFiles`, `TypeScript`, `Yaml`), the `Preset`/`createConfig` lint-staged configuration builders, and the `SAVVY-LINT` managed-section id the CLI installs.[^lint]

Every handler is reachable two ways — as a lint-staged handler and as a `savvy lint fmt <name>` CLI subcommand — so a handler's byte-format step must be a public static both entry points call, and the operation must be idempotent, or the two paths silently rewrite a file differently.[^lint] `Lint.TextFiles` is a read-only check rather than a formatter — it fails a file containing a NUL byte or invalid UTF-8, which `grep`/`rg` would skip — so its CLI entry point is `savvy lint text`, not a `fmt` subcommand, and the rule above does not apply to it. It is on in `Preset.silk()`, `Preset.standard()` and `createConfig`, off in `Preset.minimal()`. `Lint.Yaml` formats user-authored YAML synchronously through `@effected/yaml` (a pure IO-free tier); it has no config-file tier, and `indentSequences` is the option that matters — `quoteStyle` governs only newly-created scalars.[^lint] `Lint.PnpmWorkspace` exposes its byte-format step three ways over one set of stringify options: `formatContentSync` (throws `YamlStringifyError`), `formatContentResult` (a `Result`) and `formatContentEffect` (an Effect with a typed `YamlStringifyError` channel, which `savvy lint fmt pnpm-workspace` uses); the Promise-returning `formatContent` delegates to the sync form and is deprecated.[^lint]

The handlers are plain synchronous functions with no Effect runtime, because lint-staged calls them that way. They find their tools through `Command` (`src/lint/utils/Command.ts`), a thin static wrapper over the kit's synchronous facades: `detectPackageManagerSync` from `@effected/workspaces`, one memoized `makeToolDiscoverySync` over `nodeSpawnSync` from `@effected/commands` that resolves with `prefer: "global"` so global installs still win, and `LocalExec.contextFor` for exec prefixes. The lint-staged path and the Effect services therefore share one tool-discovery implementation. `Command.exec` and `Command.execSilent` are deprecated. See [lint-staged-boundary](../decisions/lint-staged-boundary.md).[^lint]

### Turbo

`Turbo` (`src/turbo/`, `export * as Turbo`) provides read-only Turborepo introspection. **Every operation invokes `turbo run … --dry=json` and never executes a task** — the namespace's load-bearing safety invariant, backing the MCP `turbo_inspect` tool.[^turbo]

The namespace splits a service for I/O (`TurboInspector` — cache diagnosis, task graph with critical path, affected-set computation, defaulting to the `build` task) from a pure, all-static transformer (`TurboDigest`) with no DI. Tool discovery is kit-owned (`@effected/commands`' `ToolDiscovery`); environment extension for a spawned command must go through `Run.extendEnv`, never core's bare `setEnv`, which replaces rather than merges the child environment.[^turbo]

### Repos

`Repos` (`src/repos/`, `export * as Repos`) owns the vendored-reference-repo mechanism: a manifest at `.repos/config.json`, git submodules under `.repos/`, and the permissions boundary that keeps those checkouts read-only. It backs `savvy repos` and the MCP `repos_inspect`/`repos_manage` tools.[^repos]

Four services: `ReposConfigStore` (validated manifest read/write, serialized via an exclusive-create lock file), `ReposManager` (the whole lifecycle: `status`, `sync`, `add`, `pin`, `note`, `remove`, `rename`, `restore`, `deregister`), `ReposDrift` (read-only, reconciles five authorities: the manifest, `.gitmodules`, the worktree, `git submodule status`, and the superproject's local git config), and `ReposLockdown` (the boundary itself — `lock` chmods a vendored tree to `0444`/`0555`, `unlock` restores `0644`/`0755`).[^repos]

The scope is `.gitmodules` sections whose path lies strictly beneath `.repos/`, decided by one internal helper, `isVendoredPath` in `drift.ts`: the path starts with `.repos/` and the rest has no empty, `.` or `..` segment, so `.repos/../bundles/shared` is outside. The root is the fixed constant `REPOS_DIR = ".repos"`; the manifest has no configurable root. `ReposDrift.check` and `ReposManager.deregister` share the helper, so the report and the refusal agree (savvy-web/systems#933). A section outside `.repos/`, such as okfit's mounted bundle at `bundles/shared` or a host repo's own submodule, never yields `orphanGitmodulesEntry`, and every `ReposManager` action leaves it byte-identical; an explicit request that names it fails with a typed `RepoNotFoundError` or `ReposConfigError`. A section named under `.repos/` whose path points elsewhere is still reported, because drift skips a section only when both its name and its path are outside. Known limitation: `add`, `remove`, `rename` and `sync` stage `.gitmodules` whole (`git add .gitmodules`), so an uncommitted edit to a foreign section in the same file is staged with them.[^repos]

The OS permissions are the boundary; the plugin's Bash/fs/MCP guards are early-warning UX in front of it — a guard can only pattern-match a command string, a `0444` file has none. The lock covers the worktree only; the submodule's git metadata directory is deliberately left writable, because locking it broke ordinary git tooling (a plain `git pull` recursing into submodules) and clients that keep per-gitdir state. The invariant is "a drifted pin is always detected and one command from repaired," not "the pin cannot drift."[^repos] See [vendored-repos-lockdown](../decisions/vendored-repos-lockdown.md) and [vendored-repos-handling](../conventions/vendored-repos-handling.md).

### Publishability and workspace analysis

The Silk publishability rule, the changeset-config accessors, and the composite workspace analyzer sit over `@effected/workspaces`: the kit supplies discovery, the `PublishTarget` value object, and the versioning/tag value classes; this package supplies Silk's `publishConfig` conventions and one release tool's config file.[^workspace-analysis]

- **`SilkPublishability`** is an all-static class: the pure `detect(pkgName, raw, binding)` recognizes only the keyed Record-map form of `publishConfig.targets`, taking a `targets.json` binding as its third argument. `readTargetsBinding` decodes that file against a schema, and a missing file or one with the wrong shape reads as no binding (`null`) rather than failing later. Precedence is targets-first: a non-empty Record-map `targets` makes the package publishable regardless of `private`; else `publishConfig.access` yields one target; else `private !== true` yields one default public target; else none.[^workspace-analysis] Each target's `provenance` defaults from its registry (true only for the npm and GitHub Packages hosts), and a declared `provenance` overrides that default. After the prod build the value is the `targets.json` binding's `provenance`, else the boolean `provenance` declared on `publishConfig.targets[id]` (a binding written by a builder older than the field omits it), else the registry default (`provenanceForRegistry`) — the same fallback `releases` takes; before the build it is read from the `publishConfig.targets` object directly.[^workspace-analysis]
- **The per-target release filter** mirrors the build's `releases` field (`ReleaseChannel`: `"all" | "stable" | "prerelease"`; `RawTargetObject` and `TargetBinding` both gain optional `releases` and `provenance`, and a `targets.json` entry with no `releases`, written by a builder older than the field, takes the filter declared on `publishConfig.targets[id]`, so upgrading the publisher before the builder never widens a declared filter; a value written into the binding wins over the declaration, and only when neither declares one does the target read as `"all"`). Four statics carry it: `isPrerelease(version)` (a SemVer prerelease suffix, build metadata ignored), `receives(releases, version)`, `distTagFor(version)` (`latest` for a final version, else the first prerelease identifier, or `next` when that identifier is empty, is `latest` (`2.0.0-latest.1`, so a prerelease never takes `latest`), or would parse as a SemVer range (`^v*(?:\d+|[xX])$`: numeric, `x`/`X`, `v<digits>`, `vx`), since npm rejects a dist-tag that `semver.validRange` accepts), and `resolveReleaseTargets(pkg, version)`. The last is a strict superset of `resolveTargets`, which it calls first so the private-directory filter and the `PublishTargetBindingError` integrity check apply unchanged, and its error channel is `PublishTargetBindingError | ReleaseChannelError`; it then joins each target back to its declaration (through `targets.json` by group directory and registry, or before the build by the `dist/prod/<id>/pkg` placeholder against `publishConfig.targets`) and returns one `ReleaseTarget` (`target`, `id`, `releases`, `receives`, `distTag`) per resolved target. A filtered target comes back with `receives: false` rather than being dropped, so a publisher reports its skips from the same join it publishes from. A `releases` value that is present but not `"all"`, `"stable"` or `"prerelease"` fails with `ReleaseChannelError` (from silk-core, re-exported here) rather than defaulting, whether it comes from `targets.json` or from the `publishConfig.targets` declaration (read as the binding fallback or before the build). A target from the `access`/`private` fallbacks has no `id` and no filter; a result with no `receives: true` entry means the version publishes nowhere, which is not an error.[^workspace-analysis] The filter deliberately stays out of the `PublishabilityDetector` layers: see [release-filter-placement](../decisions/release-filter-placement.md).
- **`ChangesetConfigReader`/`ChangesetConfig`** read and decode `.changeset/config.json`; `ChangesetConfig` is total — every accessor has error channel `never`, and a missing or unreadable config collapses to `mode: "none"` with empty defaults. The cache never self-expires; `refresh()` is the escape hatch a long-lived host (the `savvy-mcp` server) calls to observe an on-disk edit.[^workspace-analysis]
- **`SilkWorkspaceAnalyzer`** is the composite: `analyze(root)` discovers packages, detects publishability, classifies versioning, and wires fixed/linked release groups behind one entry point. It reads each package's raw manifest and `targets.json` binding directly rather than depending on a publishability service.[^workspace-analysis]

## Dependencies and platform requirements

`@savvy-web/silk-core` is a regular `workspace:*` dependency, published as the exact version; changelog, cli, mcp and silk depend on this package the same way, so every silk-core release patch-bumps this package and every silk-core or silk-effects release patch-bumps the tools above it. See [tool-closure-exact-pins](../decisions/tool-closure-exact-pins.md). `effect` is the sole framework peer (`catalog:effected:peers`, published as `~4.2.0`). Six kit packages — `@effected/changesets`, `@effected/commands`, `@effected/git`, `@effected/github`, `@effected/templates`, `@effected/workspaces` — are required peers (also `catalog:effected:peers`, published at a minor-floor caret) because their service or class identities cross this package's API boundary (templates and workspaces through the re-exported silk-core schemas); the rest of the kit are regular dependencies, written `catalog:effected:exact` because they resolve privately inside the sealed tool closure. See [kit-effect-peers-via-catalog](../decisions/kit-effect-peers-via-catalog.md). Consumers provide the platform layer and the working directory — no service defaults to `process.cwd()`.[^arch]

## Related concepts

- [silk-core](silk-core.md) — the L1 domain model this package re-exports
- [cli](cli.md), [mcp](mcp.md) — the two front ends whose command/tool logic this package supplies
- [pr-body-contract](../interfaces/pr-body-contract.md), [managed-hook-sections](../interfaces/managed-hook-sections.md), [issue-reference-grammar](../interfaces/issue-reference-grammar.md) — the frozen contracts this package's `PrBody`, `SavvySections`, and reference-parsing rely on
- [kit-effect-peers-via-catalog](../decisions/kit-effect-peers-via-catalog.md) — why four `@effected/*` packages are required peers
- [lint-staged-boundary](../decisions/lint-staged-boundary.md) — why the `Lint` handlers stay plain functions over the kit's sync tool-discovery facades

[^arch]: `../../packages/silk-effects/src`
[^changesets]: `../../packages/silk-effects/src/changesets`
[^commitlint]: `../../packages/silk-effects/src/commitlint`
[^lint]: `../../packages/silk-effects/src/lint`
[^turbo]: `../../packages/silk-effects/src/turbo`
[^repos]: `../../packages/silk-effects/src/repos`
[^workspace-analysis]: `../../packages/silk-effects/src/services`

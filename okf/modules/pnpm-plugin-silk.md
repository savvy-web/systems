---
type: Module
title: pnpm-plugin-silk
description: The single pnpm config dependency that distributes the Silk Suite's shared workspace configuration — catalogs, overrides, build/hoist/peer rules, and release-age gating — to every consuming repository.
x-okfit-kind: package
resource: ../../packages/pnpm-plugin-silk
status: stable
tags: [release, tooling]
sources:
  - id: arch
    resource: ../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts
  - id: plugin-manifest
    resource: ../../packages/pnpm-plugin-silk/package.json
  - id: workspace-config
    resource: ../../pnpm-workspace.yaml
  - id: catalog-sync-workflow
    resource: ../../.github/workflows/catalog-sync.yml
  - id: pre-push
    resource: ../../.husky/pre-push
generated:
  by: okfit/claude-code
  at: 2026-12-01T07:45:44Z
x-okfit-integrity:
  generated:
    body: eb746b86b60dd182
  verified:
    by: human:spencer
    at: 2026-12-02T17:44:26Z
    content: be5afcb43268fde2
verified:
  - by: human:spencer
    at: 2026-11-10T15:59:51Z
  - by: human:spencer
    at: 2026-11-10T17:22:29Z
  - by: human:spencer
    at: 2026-11-12T03:50:40Z
  - by: human:spencer
    at: 2026-11-25T19:23:10Z
  - by: human:spencer
    at: 2026-11-28T21:38:35Z
  - by: human:spencer
    at: 2026-12-02T17:44:26Z
---

# pnpm-plugin-silk

## Boundary

`@savvy-web/pnpm-plugin-silk` (`packages/pnpm-plugin-silk`) is a pnpm config dependency: a consuming repo adds it to `pnpm-workspace.yaml` under `configDependencies` (pinned with its integrity hash) and thereafter references `catalog:<name>` / `catalog:<name>:peers` in its manifests.[^arch] It ships exactly four catalogs — `silk` and `silk:peers`, the family catalog of this repository's own publishable packages, and `lint` and `lint:peers` — an `allowBuilds` allowlist, `publicHoistPattern`, `peerDependencyRules`, `minimumReleaseAge` gating, and the `strictDepBuilds`/`blockExoticSubdeps` defaults — see [purpose-scoped catalog naming](../conventions/purpose-scoped-catalogs.md) for the naming rule the catalog pairs follow and [the consumer catalog contract](../interfaces/silk-catalogs.md) for what a consumer may rely on staying stable. The `build`, `docs` and `test` catalogs are gone, a breaking removal for any consumer still spelling them. The Effect closure is deliberately NOT here: `catalog:effected` (`effect`, `@effect/*` and the `@effected/*` kit) and its `catalog:effected:peers` companion come from the separate `@effected/pnpm-plugin-effected` config dependency, so the two plugins version independently; Vitest and Vite likewise come from `@vitest-agent/pnpm-plugin-vitest-agent` as `catalog:vitest`.[^arch][^workspace-config] It is the only package in this repo published to npm only, never to GitHub Packages — see [independent package versioning](../decisions/independent-package-versioning.md).[^arch]

## Owner

The emitted plugin exports `{ hooks }` with a single `updateConfig(config)` that merges the frozen managed base into the consuming repo's pnpm config, local-takes-precedence with per-field enforcement levels (`absent` / `warn` / `error`).[^arch] The authored configuration is the argument object passed to `PnpmConfigPlugin({...})` in `packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts` — the single source of truth for catalogs, overrides, `allowBuilds`, hoist patterns, peer rules, release-age gating and security defaults; `src/` is two re-export lines over it.[^arch]

## Load-bearing managed entries

- **`silk` is the family catalog, and `rolldown-pnpm-config sync` owns it.** Its members are every publishable `@savvy-web/*` package of this repository except this one — changelog, cli, mcp, silk, silk-core, silk-effects and templates — each `{ dependency: "^<version>", peer: { value: "^<major>.<minor>.0", strategy: "lock-minor" }, source: "workspace" }`, consumed as `catalog:silk` and `catalog:silk:peers`. The config's `sync` block (`catalog: "silk"`, `members.scope: "@savvy-web/*"`, `commit.scope: "pnpm-plugin-silk"`) hands the catalog to `sync`, which moves each workspace entry to its next release version (the manifest version overlaid with the pending changesets) and records the moves in `.changeset/catalog-sync.md`. Never edit a workspace entry's `dependency` or that changeset by hand. In-repo edges stay `workspace:*`; the catalog is for consumers. Why it works this way is [silk-family-catalog](../decisions/silk-family-catalog.md).[^arch]
- **This package never appears in its own catalog.** It is the package the catalog ships inside: cataloguing it would make every catalog rewrite bump the plugin, which invalidates the catalog, which writes another changeset, with no end. The build refuses the entry. A new publishable `@savvy-web/*` package must be added to `silk` with `source: "workspace"` or named in `members.exclude`, or the membership gate fails; `@savvy-web/ai-plugins` has no `publishConfig.access` and so is never a member.[^arch]
- **No Silk catalog carries the toolchain, Vitest, Vite or `@types/bun`.** Every build-chain and toolchain member — tsdown, rolldown, rolldown-plugin-dts, `@microsoft/api-extractor` and the tsdoc packages, typescript, `@types/node`, tsx, react, `@rsbuild/core`, `@tsdown/exe`, `ink` — comes from `@effected/pnpm-plugin-effected`'s `catalog:effected` (its separate `effected:build` catalogs were folded in at 0.28.0), so a manifest here declares those against `catalog:effected`, or `catalog:effected:peers` in peers (see [kit-package-build](../decisions/kit-package-build.md)). Vitest, its two coverage packages and Vite are served by `@vitest-agent/pnpm-plugin-vitest-agent` as `catalog:vitest` (peers: `catalog:vitest:peers`), which also hoists them; this plugin no longer hoists `vitest`, `@vitest/coverage-*` or `@types/bun`, and its `ignoreMissing` no longer lists `typescript`, `@types/node`, `@types/bun`, `vite`, `vitest` or `@vitest/*`. `@types/bun` and `@tsdown/css` are catalogued nowhere and pinned directly (see [purpose-scoped catalog naming](../conventions/purpose-scoped-catalogs.md)). Neither `publicHoistPattern` nor `minimumReleaseAgeExclude` repeats what the kit already hoists or exempts (`effect`, `@effect/*`, `@effected/*`, `@oxc-project/*`, `@rolldown/*`, `@typescript/*`); the kit is upstream of `@savvy-web/silk` for the toolchain, which silk peers through `catalog:effected:peers`. The managed config carries no `overrides`: the former `tsdown>rolldown-plugin-dts: ^0.29.0` lift went once tsdown's own range admitted the line the kit resolves. Never take the registry's `@microsoft/api-extractor@8.0.0`, even though update tooling offers it as a major: it is a 2019 release on TypeScript ~3.1 and tsdoc 0.12.5, not a successor.[^arch][^workspace-config]
- **Release-age exemptions for Effect are the kit's, not this config's.** `minimumReleaseAgeExclude` here names Silk's own scopes and tools (`@savvy-web/*`, `@vitest/*`, `@vitest-agent/*`, `rolldown-pnpm-config`, `pnpm`, `yarn` and the like) and no `effect`, `@effect/*` or `@effected/*` entry. Every managed key lives in `lib/build/pnpm-config.plugin.ts`: an entry hand-added only to the root `pnpm-workspace.yaml` is dropped by the next `pnpm pnpm:export`, which rewrites the managed sections from the authored config.[^arch]
- **`@savvy-web/changelog` is hoisted; `@savvy-web/cli` and `@savvy-web/mcp` no longer are.** `publicHoistPattern` hoists `@savvy-web/changelog` because the changesets engine resolves the changelog id named in `.changeset/config.json` by name from the consumer root — a resolution need, not a bin. `@savvy-web/silk` now owns the `savvy`/`savvy-mcp` bins itself as shims over the front ends' `./main`, so a consumer's `node_modules/.bin` is populated off the single silk dependency with no hoist needed for cli/mcp. `excludeByRepo` drops changelog for `savvy-web-systems` — this repo consumes it as a `workspace:*` link and a public hoist would shadow it. Release order is load-bearing here: a silk that carries the bins must ship before or with the pnpm-plugin-silk that stops hoisting, or a consumer on a bin-less silk loses `savvy` from PATH.[^arch]

## Build mechanism

A config dependency cannot run an install-time build step, because it installs before any build tooling exists. `rolldown-pnpm-config` (a rolldown plugin) compiles the declarative config into a pre-built `pnpmfile.mjs` so the published artifact needs no build on the consumer side.[^arch] `effected package build` loads `lib/build/pnpm-config.plugin.ts` through `effected.toml`'s `plugins = [...]`, with `bundleNodeModules = true` and a `[package.build.looseFiles]` entry emitting `pnpmfile.mjs` from `src/pnpmfile.ts`. `pnpm pnpm:export` runs `rolldown-pnpm-config export` from `lib/build`, and `pnpm pnpm:up` runs `rolldown-pnpm-config upgrade lib/build/pnpm-config.plugin.ts`, which walks the literal at the `PnpmConfigPlugin(...)` call statically.[^arch]

## Catalog gates

Three places run `rolldown-pnpm-config sync`, each checking what it is in a position to know.

- **`pnpm catalog:check` and `pnpm catalog:sync`** are package scripts (`sync lib/build/pnpm-config.plugin.ts`, with `--check` for the first) aliased at the repo root. `--check` needs the registry. It reports version drift, which is expected on any branch that carries a changeset, so a red check there is not a defect. `catalog:sync`, like `pnpm:up` and `pnpm:export`, is the maintainer's to run.[^plugin-manifest]
- **`.github/workflows/catalog-sync.yml`** runs on the changesets release PR (head `changeset-release/main`). It checks out `main`, runs the check, syncs only when an evaluated report shows drift, formats and builds the plugin, and commits the config and `.changeset` changes to `main` as the GitHub App through `createCommitOnBranch`, so the release PR regenerates with the synced catalog. The App must be on `main`'s ruleset bypass list. The commit message is read from `.changeset/catalog-sync.commit.txt`, which is gitignored. The check run stays red on the ref where drift was found even after the repair lands.[^catalog-sync-workflow]
- **`.husky/pre-push`** builds this package through turbo, because `sync --local` reads the built pnpmfile, then runs `rolldown-pnpm-config sync --local`: membership of the `silk` catalog, and the served `lint` catalogs against the root `pnpm-workspace.yaml`. It does not check version drift and is skipped in CI.[^pre-push]

`rolldown-pnpm-config` ships an agent skill that pnpm links into `.claude/skills/rolldown-pnpm-config` (gitignored); read it for the command's flags and report format.[^workspace-config]

## Self-consumption via export

The monorepo that produces this package cannot install it as a config dependency of itself — the config dependency would need to install before the package that builds it exists. The root `pnpm-workspace.yaml` therefore lists `@effected/pnpm-plugin-effected` and `@vitest-agent/pnpm-plugin-vitest-agent` under `configDependencies`, never this package, and the full managed config from `lib/build/pnpm-config.plugin.ts` is materialized inline via the `rolldown-pnpm-config export` CLI. The managed sections of the root `pnpm-workspace.yaml` are generated output, not hand-edited; hand-maintained keys (`configDependencies`, `autoInstallPeers`, `verifyDepsBeforeRun`) survive the export. The config's `local:` block adds entries only this repo's materialized copy carries, never the distributed config — among them `minimumReleaseAgeExclude` entries for `@effected/pnpm-plugin-effected` and `@vitest-agent/pnpm-plugin-vitest-agent`, merged onto the managed list, the two config dependencies this repo installs. The `silk` catalog is not materialized there: its entries are `source: "workspace"`, and the root file carries only the `lint` pair.[^arch][^workspace-config]

## Boundaries and invariants

- **`lib/build/pnpm-config.plugin.ts` is the lone source of truth** for catalogs, overrides, `allowBuilds`, hoist patterns, peer rules, release-age gating and security defaults; do not look for the config anywhere else.[^arch]
- **Catalog `dependency` and `peer.value` deliberately diverge** — peer ranges are looser than direct ranges so consumers' peer constraints stay satisfiable as direct ranges advance. An entry is `{ dependency, peer: { value, strategy } }`, with `source: "workspace"` added on a family-catalog entry, since `rolldown-pnpm-config` 4; the older `range` key, an entry-level `strategy` and `source: "registry"` fail the build. `peer.strategy` (`lock` or `lock-minor`) is a CLI-only recompute directive for the `upgrade` command; the runtime merge ignores it.[^arch]
- **After any upgrade the export step must re-run** to re-materialize the root workspace config, since the monorepo consumes the config by export rather than by install.[^arch]
- **Versions independently** with `private: true` in source, `publishConfig.access: public`, an npm-only target, and the repo-wide `updateInternalDependencies: patch`. No `package.json` in the repo consumes it as a `workspace:` dependency. The package has no test and no `vitest` devDependency: its pnpmfile contract test was deleted because the `sync --local` and `sync --check` gates cover what it asserted, and the root vitest setup no longer builds this package.[^plugin-manifest]

[^arch]: `../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts`, loaded by `../../packages/pnpm-plugin-silk/effected.toml`
[^plugin-manifest]: `../../packages/pnpm-plugin-silk/package.json` — the `catalog:check`, `catalog:sync` and `pnpm:*` scripts and the devDependencies
[^workspace-config]: `../../pnpm-workspace.yaml` — `configDependencies`, the materialized `lint` catalogs and the `skills` settings
[^catalog-sync-workflow]: `../../.github/workflows/catalog-sync.yml`
[^pre-push]: `../../.husky/pre-push`

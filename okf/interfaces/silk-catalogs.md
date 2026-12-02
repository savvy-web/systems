---
type: Interface
title: "@savvy-web/pnpm-plugin-silk catalog names"
description: "The catalog names a consumer manifest may reference after adding this config dependency (silk, the family catalog, and lint, each with a :peers companion), what the plugin hoists, and what a consumer must not assume about catalog contents."
status: stable
x-okfit-kind: config
resource: ../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts
tags: [release, build]
sources:
  - id: pnpm-plugin-silk-architecture
    resource: ../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts
generated:
  by: okfit/claude-code
  at: 2026-12-01T07:45:44Z
x-okfit-integrity:
  generated:
    body: b97a9719d9c7f249
  verified:
    by: human:spencer
    at: 2026-12-02T17:44:26Z
    content: edb5a5cb3432aab0
verified:
  - by: human:spencer
    at: 2026-11-10T15:59:52Z
  - by: human:spencer
    at: 2026-11-10T17:22:29Z
  - by: human:spencer
    at: 2026-11-25T19:23:10Z
  - by: human:spencer
    at: 2026-11-28T21:38:34Z
  - by: human:spencer
    at: 2026-12-02T17:44:26Z
---

# @savvy-web/pnpm-plugin-silk catalog names

## The contract

After a consumer adds `@savvy-web/pnpm-plugin-silk` under
`pnpm-workspace.yaml`'s `configDependencies` (pinned with its
`+sha512-...` integrity hash), its manifests may reference the following
catalog names. `packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts`'s
`PnpmConfigPlugin({ catalogs: {...} })` argument is the single source of
truth for every catalog's contents; this concept documents the names and
guarantees, not the version ranges.[^pnpm-plugin-silk-architecture]

- **`catalog:silk`** / **`catalog:silk:peers`** — the family catalog:
  `@savvy-web/changelog`, `@savvy-web/cli`, `@savvy-web/mcp`,
  `@savvy-web/silk`, `@savvy-web/silk-core`, `@savvy-web/silk-effects` and
  `@savvy-web/templates`.
- **`catalog:lint`** / **`catalog:lint:peers`**

Those two pairs are the whole set.

**`catalog:silk` is a set of versions released together.** Its direct
range is a caret on each member's release version and its peer range floors
that version to its minor (`^<major>.<minor>.0`). The catalog moves with
every release of a member, so one bump of this config dependency brings a
consumer onto Silk versions that shipped as a set.
`@savvy-web/pnpm-plugin-silk` is not in it and never will be: a consumer
pins the config dependency itself under `configDependencies`. The name
`silk` was retired once, when it held toolchain members, and has returned
with this meaning; nothing from the old catalog is in the new one (see
[`decisions/silk-family-catalog.md`](../decisions/silk-family-catalog.md)).[^pnpm-plugin-silk-architecture]

**`catalog:build`, `catalog:docs` and `catalog:test` (and their `:peers`)
are gone**, and the removal is breaking for a consumer: a manifest that
still spells one fails the install with
`ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`. Their members moved out:

- **Vitest and Vite** (`vitest`, `@vitest/coverage-istanbul`,
  `@vitest/coverage-v8`, `vite`) are served by the separate
  `@vitest-agent/pnpm-plugin-vitest-agent` config dependency as
  `catalog:vitest` / `catalog:vitest:peers`, which also hoists them; its
  `catalog:vitest-agent` pair carries the `@vitest-agent/*` packages. This
  package neither serves nor hoists any of them.
- **The docs packages** (`@rspress/core` and its plugins, VitePress) are
  catalogued nowhere; write them as plain ranges.
- **`@types/bun`** is catalogued nowhere and no longer hoisted; pin it
  directly.
- **Effect and the toolchain** come from `@effected/pnpm-plugin-effected`,
  below.

Each `<name>` catalog carries a direct-dependency range; each
`<name>:peers` companion carries a deliberately looser peer-range literal,
so a consumer's peer constraint stays satisfiable as the direct range
advances. The two are never the same value by design — do not assume
`catalog:<name>:peers` mirrors `catalog:<name>`.[^pnpm-plugin-silk-architecture]

**`catalog:effected` is NOT provided by this package.** It comes from the
separate `@effected/pnpm-plugin-effected` config dependency as one catalog
holding `effect`, every `@effect/*` package and the `@effected/*` kit, with
a `catalog:effected:peers` companion for peer ranges and a
`catalog:effected:exact` one that publishes plain versions. The Effect closure
therefore versions independently of the Silk catalogs. The older
`catalog:effect` / `catalog:effect:peers` names, from the predecessor
`@effected/pnpm-plugin-effect`, no longer exist — see
[`decisions/kit-effect-peers-via-catalog.md`](../decisions/kit-effect-peers-via-catalog.md).[^pnpm-plugin-silk-architecture]

**The build chain and toolchain are in no Silk catalog.**
tsdown, rolldown, rolldown-plugin-dts, API Extractor and tsdoc, typescript,
tsx, `@types/node`, `@types/react`, `@types/react-dom`, react, react-dom,
ink, `@rsbuild/core` and `@tsdown/exe` come from `catalog:effected` (peers
from `catalog:effected:peers`), the same catalogs
`@effected/pnpm-plugin-effected` serves the Effect family through. The
separate `catalog:effected:build` and `catalog:effected:build:peers`
catalogs are gone: plugin 0.28.0 folded them into `effected`,
`effected:peers` and `effected:exact` at the same versions, and a manifest
that still spells one fails the install with
`ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`. This package hoists none of
those packages and repeats none of the kit's `minimumReleaseAgeExclude`
globs; both are the kit's. A consumer that referenced those names through a
Silk catalog must move its direct dependencies to `catalog:effected` and its
peer dependencies to `catalog:effected:peers`; and a consumer that installs
`@savvy-web/silk` without `@effected/pnpm-plugin-effected` is not supported:
silk declares the toolchain as `catalog:effected:peers` peers, so the kit is
upstream of silk for it (see
[`decisions/kit-package-build.md`](../decisions/kit-package-build.md)).[^pnpm-plugin-silk-architecture]

## What the config dependency hoists

**`@savvy-web/changelog` is the only `@savvy-web/*` package hoisted**, via
`publicHoistPattern`, beside the `lint` catalog's command-line tools — the
changesets engine resolves the changelog id named in
`.changeset/config.json` by name from the consumer root, which is a
resolution need, not a bin need. `@savvy-web/cli` and `@savvy-web/mcp` are
**no longer hoisted**: `@savvy-web/silk` owns the `savvy`/`savvy-mcp` bins
itself as shims over the front ends' `./main`, so a consumer's
`node_modules/.bin` is populated off the single silk dependency under
every package manager with no hoist required.[^pnpm-plugin-silk-architecture]

A consumer that still expects `cli`/`mcp` on the hoist list — e.g. an older
integration written against a previous release of this config dependency
— must upgrade `@savvy-web/silk` to a release that carries the bins
before or with adopting a pnpm-plugin-silk release that stops hoisting
them, or `savvy` disappears from PATH.[^pnpm-plugin-silk-architecture]

## What a consumer must not assume

- **Catalog contents are not this document's concern and may change on any
  release** — only the catalog *names* above and the `<name>`/`<name>:peers`
  divergence are the stable part of this contract.
- **Do not assume `@savvy-web/cli` or `@savvy-web/mcp` are hoisted** — only
  `@savvy-web/changelog` is, and only outside this monorepo (this repo's own
  `excludeByRepo` entry drops it here, since it consumes changelog as a
  `workspace:*` link instead).
- **Do not assume this plugin supplies the Effect or build-chain catalogs** —
  add `@effected/pnpm-plugin-effected` separately for `catalog:effected`,
  `catalog:effected:peers` and `catalog:effected:exact`, which carry both.
- **Do not assume this plugin supplies or hoists Vitest, Vite or
  `@types/bun`** — none is in any Silk catalog or on its hoist list (see
  the contract above).
- **Do not assume a `catalog:silk` range from one release equals the next
  release's** — the family catalog is rewritten on every release of a
  member, which is its purpose.
- **`peer.strategy` values on a catalog package entry (`lock`/`lock-minor`)
  are an upgrade-CLI-only directive** and carry no runtime meaning for a
  consumer's install.

## Related

- [`modules/pnpm-plugin-silk.md`](../modules/pnpm-plugin-silk.md) — the
  package that authors and ships this config.
- [`conventions/purpose-scoped-catalogs.md`](../conventions/purpose-scoped-catalogs.md)
  — the naming convention these catalogs follow and how a package should
  reference them.
- [`decisions/silk-family-catalog.md`](../decisions/silk-family-catalog.md)
  — why the family catalog exists and who writes its versions.
- [`decisions/kit-effect-peers-via-catalog.md`](../decisions/kit-effect-peers-via-catalog.md)
  — why the Effect catalog is supplied separately rather than by this
  package.

[^pnpm-plugin-silk-architecture]: `../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts`

---
type: Interface
title: "@savvy-web/pnpm-plugin-silk catalog names"
description: "The catalog names a consumer manifest may reference after adding this config dependency (only docs and lint, each with a :peers companion), what the plugin hoists, and what a consumer must not assume about catalog contents."
status: stable
x-okfit-kind: config
resource: ../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts
tags: [release, build]
sources:
  - id: pnpm-plugin-silk-architecture
    resource: ../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts
  - id: pnpmfile-contract
    resource: ../../packages/pnpm-plugin-silk/__test__/e2e/pnpmfile-contract.e2e.test.ts
generated:
  by: okfit/claude-code
  at: 2026-11-28T21:38:34Z
x-okfit-integrity:
  generated:
    body: d0ada8fb599f81cb
  verified:
    by: human:spencer
    at: 2026-11-28T21:38:34Z
    content: b69ac3c148a2cfc8
verified:
  - by: human:spencer
    at: 2026-11-10T15:59:52Z
  - by: human:spencer
    at: 2026-11-10T17:22:29Z
  - by: human:spencer
    at: 2026-11-25T19:23:10Z
  - by: human:spencer
    at: 2026-11-28T21:38:34Z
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

- **`catalog:docs`** / **`catalog:docs:peers`**
- **`catalog:lint`** / **`catalog:lint:peers`**

Those two pairs are the whole set. **`catalog:build`, `catalog:silk` and
`catalog:test` (and their `:peers`) are gone**, and the removal is
breaking for a consumer: a manifest that still spells one fails the
install with `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`. The pnpmfile
contract test asserts the built config exposes exactly the `docs` and
`lint` pairs and none of the removed names.[^pnpmfile-contract] Their
last members moved out:

- **Vitest** (`vitest`, `@vitest/coverage-istanbul`, `@vitest/coverage-v8`,
  `@vitest/expect`) is versioned by `@vitest-agent/plugin`'s peer ranges,
  not by this package. Until vitest-agent publishes a config dependency
  serving a `catalog:vitest`, write them as a literal range matching those
  peers (`^5.1.0` today).
- **`@types/bun`** is catalogued nowhere; pin it directly.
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
a `catalog:effected:peers` companion for peer ranges. The Effect closure
therefore versions independently of the Silk catalogs. The older
`catalog:effect` / `catalog:effect:peers` names, from the predecessor
`@effected/pnpm-plugin-effect`, no longer exist — see
[`decisions/kit-effect-peers-via-catalog.md`](../decisions/kit-effect-peers-via-catalog.md).[^pnpm-plugin-silk-architecture]

**The build chain and toolchain are in neither catalog.**
tsdown, rolldown, rolldown-plugin-dts, API Extractor and tsdoc, typescript,
tsx, `@types/node`, `@types/react`, `@types/react-dom`, react, react-dom,
`@rsbuild/core` and `@tsdown/exe` come from `catalog:effected:build` (peers
from `catalog:effected:build:peers`), which `@effected/pnpm-plugin-effected`
also supplies. This package hoists none of them and repeats none of the
kit's `minimumReleaseAgeExclude` globs; both are the kit's. A consumer that
referenced those names through a Silk catalog must move its direct
dependencies to `catalog:effected:build` and its peer dependencies to
`catalog:effected:build:peers`; and a consumer that installs `@savvy-web/silk`
without `@effected/pnpm-plugin-effected` is not supported: silk declares
the toolchain as `catalog:effected:build:peers` peers, so the kit is
upstream of silk for it (see
[`decisions/kit-package-build.md`](../decisions/kit-package-build.md)).[^pnpm-plugin-silk-architecture]

## What the config dependency hoists

**Only `@savvy-web/changelog` is hoisted**, via `publicHoistPattern` — the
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
  `catalog:effected:build` and their `:peers` companions.
- **Do not assume this plugin supplies Vitest or `@types/bun`** — neither
  is in any Silk catalog (see the contract above).
- **`strategy` values on a catalog package entry (`lock`/`lock-minor`) are
  an upgrade-CLI-only directive** and carry no runtime meaning for a
  consumer's install.

## Related

- [`modules/pnpm-plugin-silk.md`](../modules/pnpm-plugin-silk.md) — the
  package that authors and ships this config.
- [`conventions/purpose-scoped-catalogs.md`](../conventions/purpose-scoped-catalogs.md)
  — the naming convention these catalogs follow and how a package should
  reference them.
- [`decisions/kit-effect-peers-via-catalog.md`](../decisions/kit-effect-peers-via-catalog.md)
  — why the Effect catalog is supplied separately rather than by this
  package.

[^pnpm-plugin-silk-architecture]: `../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts`
[^pnpmfile-contract]: `../../packages/pnpm-plugin-silk/__test__/e2e/pnpmfile-contract.e2e.test.ts`

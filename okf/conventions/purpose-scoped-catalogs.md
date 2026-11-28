---
type: Convention
status: stable
title: Spell dependency ranges through purpose-scoped catalogs
description: "Declare a dependency against catalog:docs / catalog:lint (each with a <name>:peers companion), catalog:effected (catalog:effected:exact in the dependencies of the savvy tool closure, catalog:effected:peers in peerDependencies) for effect, @effect/* and @effected/*, or catalog:effected:build (catalog:effected:build:peers in peers) for the build chain — never a hand-pinned version (except Vitest, a literal range matching @vitest-agent/plugin's peers until catalog:vitest exists, and @types/bun), and never a retired catalog:build / catalog:silk / catalog:test or camelCase <name>Peers spelling."
tags: [release, build]
stale_after: 2026-12-11T00:00:00Z
sources:
  - id: pnpm-plugin-silk-arch
    resource: ../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts
generated:
  by: okfit/claude-code
  at: 2026-11-28T20:48:59Z
x-okfit-integrity:
  generated:
    body: dde61c189c903382
  verified:
    by: human:spencer
    at: 2026-11-28T21:38:35Z
    content: b67eb825611bd732
verified:
  - by: human:spencer
    at: 2026-11-10T15:59:52Z
  - by: human:spencer
    at: 2026-11-10T17:22:29Z
  - by: human:spencer
    at: 2026-11-12T03:50:40Z
  - by: human:spencer
    at: 2026-11-28T21:38:35Z
---

# Spell dependency ranges through purpose-scoped catalogs

Spell every dependency range as `catalog:<name>` (or `catalog:<name>:peers` for a peer range), never a literal version. Two Silk-authored catalog pairs remain — `catalog:docs` and `catalog:lint`, each with a `<name>:peers` companion carrying a looser peer range for the same packages. Do not write `catalog:build`, `catalog:silk` or `catalog:test` (or their `:peers`): the config no longer ships them, and a manifest that spells one fails the install with `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`. Do not use the retired camelCase `<name>Peers` spelling (e.g. `lintPeers`) either; the only correct form is the colon-suffixed `<name>:peers`.[^pnpm-plugin-silk-arch]

Two interim exceptions to the no-literal rule cover what those catalogs held. Write `vitest`, `@vitest/coverage-istanbul`, `@vitest/coverage-v8` and `@vitest/expect` as a literal range matching `@vitest-agent/plugin`'s peer ranges (`^5.1.0` today), in `devDependencies` and in silk's published `peerDependencies` alike; `@vitest-agent/plugin` owns those versions, so bump the literal when its peers move. This lasts until vitest-agent ships its planned config dependency serving `catalog:vitest` (peer ranges) and `catalog:vitest-agent` (its own packages); then install it beside `@effected/pnpm-plugin-effected` and switch the literals to `catalog:vitest`. Pin `@types/bun` directly (`^1.4.5` in silk's peers); no catalog carries it.

Spell `effect`, every `@effect/*` package and every `@effected/*` kit package as `catalog:effected` in `dependencies` and `devDependencies`, and as `catalog:effected:peers` in `peerDependencies`. In the `dependencies` of the tool closure — silk, cli, mcp, changelog, silk-effects and silk-core — spell them `catalog:effected:exact` instead, which publishes a plain version rather than the catalog's caret; `packages/silk/__test__/tool-closure.test.ts` fails on any other spelling there (see [tool-closure-exact-pins](../decisions/tool-closure-exact-pins.md)). All three catalogs come from the separate `@effected/pnpm-plugin-effected` config dependency. Never spell a peer `catalog:effected`: since plugin 0.26.0 that catalog names each Effect family member at its exact override version, so the peer would publish an exact pin. Do not write `catalog:effect` or `catalog:effect:peers`: they were retired with the move from `@effected/pnpm-plugin-effect` to `@effected/pnpm-plugin-effected` 0.20.0, and a manifest that still spells one fails the install with `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`. Do not hand-write overrides pinning Effect family members either; the plugin pins the whole family graph-wide itself, and its exact `effected` catalog covers the `catalog:` specs pnpm's overrides do not reach (pnpm/pnpm#17922). Never put Effect ranges into the Silk-authored catalogs above, and never introduce an `effect3`-named catalog: it does not exist, was removed upstream, and no manifest in this repo resolves against it.

Spell every build-chain and toolchain package — tsdown, rolldown, rolldown-plugin-dts, `@microsoft/api-extractor` and the tsdoc packages, typescript, `@types/node`, tsx, react, `@rsbuild/core`, `@tsdown/exe` — as `catalog:effected:build` in direct dependencies and `catalog:effected:build:peers` in peers; `@effected/pnpm-plugin-effected` supplies both. No Silk catalog carries a toolchain member; do not add one to `docs` or `lint` (see [kit-package-build](../decisions/kit-package-build.md)). `@tsdown/css` is the one exception to the no-literal-version rule: no catalog — Silk's or the kit's — carries it, so pin it directly where a package needs it.

Author every catalog value in exactly one place: `packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts`'s `PnpmConfigPlugin({...})` argument, as a `{ range, peer?, strategy? }` entry per package. `range` feeds the `<name>` catalog and `peer` feeds the `<name>:peers` catalog; the two deliberately diverge so a consumer's peer constraint stays satisfiable as the direct range advances. Do not hand-edit the root `pnpm-workspace.yaml`'s catalog blocks directly — they are generated output, rewritten from that file by `pnpm pnpm:export`, and a hand edit is overwritten on the next export. The one exception is removal: the export does not delete a catalog dropped from the config, so after removing a catalog, delete its block (and its `:peers` block) from the root `pnpm-workspace.yaml` by hand.[^pnpm-plugin-silk-arch]

Run the maintainer workflow from the repo root rather than reaching into `packages/pnpm-plugin-silk` directly: `pnpm pnpm:up` to bump ranges and recompute peers per each package's `strategy`, `pnpm pnpm:preview` to inspect changes before committing to them, and `pnpm pnpm:export` after any upgrade to re-materialize the root workspace file, since this monorepo consumes its own catalog config by export rather than by install.[^pnpm-plugin-silk-arch]

See [pnpm-plugin-silk](../modules/pnpm-plugin-silk.md) for the package this convention governs, [silk-catalogs](../interfaces/silk-catalogs.md) for the catalog contract from a consumer's side, and [kit-effect-peers-via-catalog](../decisions/kit-effect-peers-via-catalog.md) for why the `@effected/*` kit's identity-carrying packages are peered through `catalog:effected:peers`, and what that does to published peer ranges.

[^pnpm-plugin-silk-arch]: `../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts` — the `PnpmConfigPlugin({...})` catalog authoring point

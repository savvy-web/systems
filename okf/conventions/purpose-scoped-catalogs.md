---
type: Convention
status: stable
title: Spell dependency ranges through purpose-scoped catalogs
description: "Declare a dependency against catalog:lint or the family catalog catalog:silk (each with a <name>:peers companion), catalog:effected (catalog:effected:exact in the dependencies of the savvy tool closure, catalog:effected:peers in peerDependencies) for effect, @effect/*, @effected/* and the build chain, and catalog:vitest for Vitest and Vite — never a hand-pinned version (except @types/bun and @tsdown/css), never a hand-edited catalog:silk entry, and never a retired catalog:effected:build / catalog:build / catalog:docs / catalog:test or camelCase <name>Peers spelling."
tags: [release, build]
stale_after: 2026-12-11T00:00:00Z
sources:
  - id: pnpm-plugin-silk-arch
    resource: ../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts
  - id: workspace-config
    resource: ../../pnpm-workspace.yaml
generated:
  by: okfit/claude-code
  at: 2026-12-01T07:45:44Z
x-okfit-integrity:
  generated:
    body: 96dc4e4fbddc5899
  verified:
    by: human:spencer
    at: 2026-12-02T17:44:26Z
    content: 6c9fcdf1bc01765c
verified:
  - by: human:spencer
    at: 2026-11-10T15:59:52Z
  - by: human:spencer
    at: 2026-11-10T17:22:29Z
  - by: human:spencer
    at: 2026-11-12T03:50:40Z
  - by: human:spencer
    at: 2026-11-28T21:38:35Z
  - by: human:spencer
    at: 2026-12-02T17:44:26Z
---

# Spell dependency ranges through purpose-scoped catalogs

Spell every dependency range as `catalog:<name>` (or `catalog:<name>:peers` for a peer range), never a literal version. `@savvy-web/pnpm-plugin-silk` serves exactly two Silk-authored pairs — `catalog:silk` and `catalog:lint`, each with a `<name>:peers` companion carrying a looser peer range for the same packages. Do not write `catalog:build`, `catalog:docs` or `catalog:test` (or their `:peers`): the config no longer ships them, and a manifest that spells one fails the install with `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`. Do not use the retired camelCase `<name>Peers` spelling (e.g. `lintPeers`) either; the only correct form is the colon-suffixed `<name>:peers`.[^pnpm-plugin-silk-arch]

Treat `catalog:silk` as the family catalog and nothing else: it holds this repository's publishable `@savvy-web/*` packages (changelog, cli, mcp, silk, silk-core, silk-effects, templates), not the toolchain members an earlier catalog of the same name held. Write `catalog:silk` and `catalog:silk:peers` in a consumer repository's manifests. Inside this repository keep every in-repo edge `workspace:*`; never replace one with `catalog:silk` (see [tool-closure-exact-pins](../decisions/tool-closure-exact-pins.md)). Never edit a family entry's `dependency` or `.changeset/catalog-sync.md` by hand: `rolldown-pnpm-config sync` writes both. Never add `@savvy-web/pnpm-plugin-silk` to its own catalog; the build refuses it. When you add a publishable `@savvy-web/*` package, add it to `silk` with `source: "workspace"` or name it in the `sync` block's `members.exclude` in the same change, or the pre-push membership gate blocks the push.[^pnpm-plugin-silk-arch]

Take Vitest and Vite from `@vitest-agent/pnpm-plugin-vitest-agent`, the config dependency installed beside `@effected/pnpm-plugin-effected`: `catalog:vitest` (peers: `catalog:vitest:peers`) serves `vitest`, `@vitest/coverage-istanbul`, `@vitest/coverage-v8` and `vite`, and `catalog:vitest-agent` serves the `@vitest-agent/*` packages. Spell `vitest` as `catalog:vitest` in every package's `devDependencies`, and `@savvy-web/silk`'s `vitest`, `@vitest/coverage-*` and `vite` peers as `catalog:vitest:peers`; the root manifest spells `@vitest-agent/plugin` as `catalog:vitest-agent`. Never write a literal Vitest or Vite range. `@vitest/expect` is in neither catalog, so it alone stays a literal (`^5.1.0` in silk's peers). Pin `@types/bun` directly (`^1.4.5` in silk's peers); no catalog carries it.[^workspace-config]

Spell `effect`, every `@effect/*` package and every `@effected/*` kit package as `catalog:effected` in `dependencies` and `devDependencies`, and as `catalog:effected:peers` in `peerDependencies`. In the `dependencies` of the tool closure — silk, cli, mcp, changelog, silk-effects and silk-core — spell them `catalog:effected:exact` instead, which publishes a plain version rather than the catalog's caret; `packages/silk/__test__/tool-closure.test.ts` fails on any other spelling there (see [tool-closure-exact-pins](../decisions/tool-closure-exact-pins.md)). All three catalogs come from the separate `@effected/pnpm-plugin-effected` config dependency. Never spell a peer `catalog:effected`: since plugin 0.26.0 that catalog names each Effect family member at its exact override version, so the peer would publish an exact pin. Do not write `catalog:effect` or `catalog:effect:peers`: they were retired with the move from `@effected/pnpm-plugin-effect` to `@effected/pnpm-plugin-effected` 0.20.0, and a manifest that still spells one fails the install with `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`. Do not hand-write overrides pinning Effect family members either; since 0.28.0 the plugin pins each family member on the kit's own dependency edges (one `@effected/*><member>` override per member, no longer graph-wide), and its exact `effected` catalog covers the `catalog:` specs pnpm's overrides do not reach (pnpm/pnpm#17922). A dependency that brings its own `effect` therefore keeps it, so count the resolved `effect` copies in the lockfile after a plugin bump. Never put Effect ranges into the Silk-authored catalogs above, and never introduce an `effect3`-named catalog: it does not exist, was removed upstream, and no manifest in this repo resolves against it.

Spell every build-chain and toolchain package — tsdown, rolldown, rolldown-plugin-dts, `@microsoft/api-extractor` and the tsdoc packages, typescript, `@types/node`, tsx, react and its types, ink, `@rsbuild/core`, `@tsdown/exe` — through the same three catalogs: `catalog:effected` in direct dependencies and `catalog:effected:peers` in peers. Do not write `catalog:effected:build` or `catalog:effected:build:peers`: `@effected/pnpm-plugin-effected` 0.28.0 folded both into `effected`, `effected:peers` and `effected:exact` at the same versions, and a manifest that still spells one fails the install with `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`. No Silk catalog carries a toolchain member; do not add one to `silk` or `lint` (see [kit-package-build](../decisions/kit-package-build.md)). `@tsdown/css` is the one exception to the no-literal-version rule: no catalog — Silk's or the kit's — carries it, so pin it directly where a package needs it.

Author every catalog value in exactly one place: `packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts`'s `PnpmConfigPlugin({...})` argument, as a `{ dependency, peer: { value, strategy } }` entry per package (the `rolldown-pnpm-config` 4 shape; the older `range` key, an entry-level `strategy` and `source: "registry"` now fail the build). `dependency` feeds the `<name>` catalog and `peer.value` feeds the `<name>:peers` catalog; the two deliberately diverge so a consumer's peer constraint stays satisfiable as the direct range advances. Author the `lint` entries by hand and through `pnpm pnpm:up`; leave the `silk` entries' versions to `sync`, as above. Do not hand-edit the root `pnpm-workspace.yaml`'s catalog blocks directly — they are generated output, rewritten from that file by `pnpm pnpm:export`, and a hand edit is overwritten on the next export. The one exception is removal: the export does not delete a catalog dropped from the config, so after removing a catalog, delete its block (and its `:peers` block) from the root `pnpm-workspace.yaml` by hand.[^pnpm-plugin-silk-arch]

Run the maintainer workflow from the repo root rather than reaching into `packages/pnpm-plugin-silk` directly: `pnpm pnpm:up` to bump ranges and recompute peers per each package's `peer.strategy`, `pnpm pnpm:preview` to inspect changes before committing to them, and `pnpm pnpm:export` after any upgrade to re-materialize the root workspace file, since this monorepo consumes its own catalog config by export rather than by install. Rebuild the plugin after an upgrade and export before pushing: the pre-push gate reads the built pnpmfile and compares its `lint` catalogs with the root `pnpm-workspace.yaml`. Use `pnpm catalog:check` to read family-catalog drift (it needs the registry, and reports drift on any branch with a changeset, which is expected); run `pnpm catalog:sync`, `pnpm pnpm:up` and `pnpm pnpm:export` only when the maintainer asks.[^pnpm-plugin-silk-arch]

See [pnpm-plugin-silk](../modules/pnpm-plugin-silk.md) for the package this convention governs, [silk-family-catalog](../decisions/silk-family-catalog.md) for why `sync` owns the family catalog, [silk-catalogs](../interfaces/silk-catalogs.md) for the catalog contract from a consumer's side, and [kit-effect-peers-via-catalog](../decisions/kit-effect-peers-via-catalog.md) for why the `@effected/*` kit's identity-carrying packages are peered through `catalog:effected:peers`, and what that does to published peer ranges.

[^pnpm-plugin-silk-arch]: `../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts` — the `PnpmConfigPlugin({...})` catalog authoring point
[^workspace-config]: `../../pnpm-workspace.yaml` — `configDependencies` lists `@effected/pnpm-plugin-effected` and `@vitest-agent/pnpm-plugin-vitest-agent`

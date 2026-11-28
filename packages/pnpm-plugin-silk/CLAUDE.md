# @savvy-web/pnpm-plugin-silk

`@savvy-web/pnpm-plugin-silk` is the unified pnpm **config dependency** for the Silk Suite. At `pnpm install` it injects into every consuming repo two purpose-scoped catalog pairs — `docs` and `lint`, each with a `<name>:peers` companion carrying permissive peer ranges — plus `allowBuilds`, `publicHoistPattern`, `peerDependencyRules`, `minimumReleaseAge` gating, and the `strictDepBuilds`/`blockExoticSubdeps` defaults. The `build`, `silk` and `test` catalogs are GONE (a breaking removal for consumers), as is the camelCase `<name>Peers` spelling (0.27.0); the Effect closure comes from the separate `@effected/pnpm-plugin-effected` config dependency as `catalog:effected`.

## Key surface

- `private: true` source, `publishConfig.access: public`, **npm-registry-only** — the one repo package not also published to GitHub Packages (`publishConfig.targets: { npm: true }`).
- Built **in-tree** by `effected package build`: `effected.toml` loads `lib/build/pnpm-config.plugin.ts` through `plugins = [...]`, and that file's `PnpmConfigPlugin({...})` call (from `rolldown-pnpm-config`) is the single source of truth for the entire distributed config (catalogs, hoist/build/peer rules). `bundleNodeModules = true`; `[package.build.looseFiles]` emits `pnpmfile.mjs` from `src/pnpmfile.ts`. Keep the config a literal at the `PnpmConfigPlugin(...)` call — the upgrade CLI walks it statically.
- `src/index.ts` and `src/pnpmfile.ts` are one-line re-exports of `rolldown-pnpm-config/virtual/{catalogs,pnpmfile}` — no hand-written logic lives in `src/`.
- Self-consumption: the monorepo cannot be its own config dependency, so the config is materialized into the root `pnpm-workspace.yaml` via `pnpm pnpm:export`. Edit the config in `lib/build/pnpm-config.plugin.ts`, then run `pnpm pnpm:export` to refresh the local workspace yaml.
- Maintainer commands at repo root (proxy to `rolldown-pnpm-config`): `pnpm pnpm:up` (interactive catalog bump; runs `rolldown-pnpm-config upgrade lib/build/pnpm-config.plugin.ts`), `pnpm pnpm:preview`, `pnpm pnpm:export` (both run from `lib/build`).
- No catalog carries the toolchain, Vitest or `@types/bun`: the toolchain (tsdown, rolldown, api-extractor, tsdoc, typescript, `@types/node`, tsx, react, `ink`, …) is the kit's `catalog:effected:build`, and the contract test rejects it from every Silk catalog; Vitest follows `@vitest-agent/plugin`'s peers as a literal range until a `catalog:vitest` exists; `@types/bun` and `@tsdown/css` are pinned directly. The export does not delete a dropped catalog — prune its root `pnpm-workspace.yaml` block by hand. The managed config carries NO `overrides`. Never take the `@microsoft/api-extractor@8.0.0` the update tool offers as a major — a 2019 release on TypeScript ~3.1, not a successor. See `@../../okf/conventions/purpose-scoped-catalogs.md`.
- Versions **independently** (as every package now does — `.changeset/config.json` defines no `fixed` or `linked` groups) and is **npm-registry-only**.

## Design

Load for the config-dependency model, the `rolldown-pnpm-config` plugin contract, and the self-consumption export flow:
→ `@../../okf/modules/pnpm-plugin-silk.md`
Load when editing the distributed config or the export/self-consumption pipeline.

The catalog names a consumer manifest may reference, as a consumer-side interface:
→ `@../../okf/interfaces/silk-catalogs.md`
Load when adding, renaming, or removing a catalog, or changing what the plugin hoists.

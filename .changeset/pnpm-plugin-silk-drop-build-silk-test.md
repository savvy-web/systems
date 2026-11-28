---
"@savvy-web/pnpm-plugin-silk": minor
---

## Breaking Changes

- The `build`, `silk` and `test` catalogs and their `:peers` companions are removed; only `docs` and `lint` (with `docs:peers` and `lint:peers`) remain. A manifest that still spells `catalog:build`, `catalog:silk` or `catalog:test` fails to install. Take the toolchain from `@effected/pnpm-plugin-effected`'s `catalog:effected:build`, write Vitest as a plain range matching `@vitest-agent/plugin`'s peers (`^5.1.0`), and pin `@types/bun` directly. Exporting the config does not delete a catalog it no longer defines, so prune the old blocks from `pnpm-workspace.yaml` by hand.

## Maintenance

- The `lint` catalog moves Biome to `2.6.9`, `@changesets/cli` to `^3.1.0` and `lint-staged` to `^17.6.2`; the `docs` catalog moves `@rspress/core` and `@rspress/plugin-sitemap` to `^2.1.5` and Vite to `^8.4.0`.

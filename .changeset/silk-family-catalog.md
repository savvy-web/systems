---
"@savvy-web/pnpm-plugin-silk": minor
---

## Breaking Changes

### The docs Catalog Is Removed

- The `docs` and `docs:peers` catalogs are no longer served. A manifest that names `catalog:docs` or `catalog:docs:peers` fails to install. Write `@rspress/core`, its plugins and VitePress as plain ranges, and take Vite from `catalog:vitest` of `@vitest-agent/pnpm-plugin-vitest-agent`.
- The plugin no longer hoists `vitest`, `@vitest/coverage-istanbul`, `@vitest/coverage-v8` or `@types/bun` to the workspace root, and no longer exempts `@yarnpkg/*` from `minimumReleaseAge`.

## Features

### The silk Family Catalog

- A new `silk` catalog serves every publishable Silk package (`@savvy-web/silk`, `cli`, `mcp`, `changelog`, `silk-effects`, `silk-core` and `templates`) at its current release version. Write `catalog:silk` for a dependency and `catalog:silk:peers` for a peer, whose range floors each package to its minor.
- The catalog moves with every release of those packages, so one bump of this config dependency brings a consumer onto a set of Silk versions that were released together.

## Maintenance

- The `lint` catalog moves `@commitlint/cli` and `@commitlint/config-conventional` from `^21.2.4` to `^21.3.0`, and `lint-staged` from `^17.6.2` to `^17.6.3`.

---
type: Decision
title: Serve the Silk family as a catalog that rolldown-pnpm-config sync owns
description: "@savvy-web/pnpm-plugin-silk serves a silk / silk:peers catalog of every publishable @savvy-web/* package in this repository except itself, and rolldown-pnpm-config sync, not a maintainer, writes its versions: checked and repaired on the release PR, gated for membership at pre-push."
status: draft
tags: [deps, release, ci]
sources:
  - id: plugin-config
    resource: ../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts
  - id: plugin-manifest
    resource: ../../packages/pnpm-plugin-silk/package.json
  - id: root-manifest
    resource: ../../package.json
  - id: catalog-sync-workflow
    resource: ../../.github/workflows/catalog-sync.yml
  - id: pre-push
    resource: ../../.husky/pre-push
  - id: vitest-setup
    resource: ../../vitest.setup.ts
  - id: owner
    resource: conversation with the repository owner
    author: human:spencer
    last_modified: 2026-12-01
generated:
  by: okfit/claude-code
  at: 2026-12-01T07:45:44Z
x-okfit-integrity:
  generated:
    body: 1232424e5f24e65a
---

# Serve the Silk family as a catalog that rolldown-pnpm-config sync owns

## Context

[pnpm-plugin-silk](../modules/pnpm-plugin-silk.md) distributes shared pnpm configuration to every Silk repository, but until this decision it said nothing about the Silk packages themselves: a consumer wrote each `@savvy-web/*` range by hand and moved them one at a time. The plugin's remaining Silk-authored catalog was `lint`; `docs` went with the repository's docs site, and an earlier catalog named `silk`, which held toolchain members, had already been retired.

A catalog of the repository's own packages has a property the third-party catalogs lack: its correct contents are the versions the next release will publish, which only the pending changesets know. A hand-maintained range is wrong from the moment a changeset lands until someone remembers to edit it. `@vitest-agent/pnpm-plugin-vitest-agent` already solves the same problem for its own family with `rolldown-pnpm-config`'s `sync` command, and this decision follows that model.[^owner]

## Decision

Decided by Spencer on 2026-12-01.[^owner]

- The plugin serves a family catalog named `silk`, with a `silk:peers` companion. Its members are every publishable `@savvy-web/*` package of this repository except the plugin: changelog, cli, mcp, silk, silk-core, silk-effects and templates. Each entry is `{ dependency: "^<version>", peer: { value: "^<major>.<minor>.0", strategy: "lock-minor" }, source: "workspace" }`.[^plugin-config]
- `rolldown-pnpm-config sync` owns the catalog. The config's `sync` block is `{ catalog: "silk", members: { scope: "@savvy-web/*" }, commit: { scope: "pnpm-plugin-silk" } }`. `sync` moves each workspace entry to its next release version (the manifest version overlaid with the pending changesets) and records the moves in `.changeset/catalog-sync.md`. Nobody edits a workspace entry's `dependency`, or that changeset, by hand.[^plugin-config]
- The plugin never appears in its own catalog. Cataloguing it would make every catalog rewrite bump the plugin, which invalidates the catalog, which writes another changeset: a release loop with no end. The build refuses the entry.[^plugin-config]
- Membership is gated. A new publishable `@savvy-web/*` package is added to the catalog with `source: "workspace"` or named in `members.exclude`; otherwise the membership gate fails. `@savvy-web/ai-plugins` has no `publishConfig.access`, so it is never a member.[^plugin-config]
- No breaking-floor pass runs: the family pins its siblings with `workspace:*`, so in-repo edges are untouched and [the sealed tool closure](tool-closure-exact-pins.md) is unchanged. `catalog:silk` is for consumers of this repository's packages, not for manifests inside it.[^plugin-config]
- Three gates run the command, each for what it can know:
  - `pnpm catalog:check` (`sync … --check`) and `pnpm catalog:sync`, package scripts aliased at the root. `--check` needs the registry and reports version drift, which is expected on any branch that carries a changeset.[^plugin-manifest][^root-manifest]
  - `.github/workflows/catalog-sync.yml` runs on the changesets release PR. It checks first, syncs only when an evaluated check reports drift, builds the plugin, and commits the repair to `main` as the GitHub App through `createCommitOnBranch`. The App must be on `main`'s ruleset bypass list. The commit message comes from `.changeset/catalog-sync.commit.txt`, which is gitignored.[^catalog-sync-workflow]
  - `.husky/pre-push` builds the plugin through turbo and runs `rolldown-pnpm-config sync --local`: membership, and the served `lint` catalogs against the root `pnpm-workspace.yaml`. It is skipped in CI and does not check version drift.[^pre-push]
- The package's pnpmfile contract test is deleted. The two CLI gates cover what it asserted, so the package has no test and no `vitest` devDependency, and the root vitest setup no longer builds it.[^owner][^vitest-setup]

## Alternatives rejected

- **Hand-maintained family ranges.** Rejected: the right value is the next release version, known only from pending changesets, so a hand edit is stale by construction and its absence is invisible until a consumer installs a mismatched set.
- **Cataloguing the plugin alongside its siblings.** Rejected: it is the release loop described above. The omission is the termination condition, not an oversight.
- **Checking version drift at pre-push.** Rejected: a branch with a changeset is always behind until the release PR's Catalog Sync job runs, so the gate would block ordinary pushes. Pre-push checks only what a branch can get right, membership and the `lint` catalogs.
- **Keeping the pnpmfile contract test beside the CLI gates.** Rejected by the owner: `sync --local` and `sync --check` assert the same catalog shape against the real config, and the test was the only reason the package carried Vitest and a place in the test-time build.[^owner]

## Consequences

- One bump of the config dependency moves a consumer onto a set of Silk versions that were released together.
- Every release of a member rewrites the catalog, so every such release also releases the plugin. That coupling is intended; it is why the plugin itself must stay out.
- The name `silk` has returned with a different meaning. Deprecated concepts that mention `catalog:silk` describe the retired toolchain catalog, not this one.
- The release pipeline now depends on the GitHub App's bypass of `main`'s ruleset. Without it the Catalog Sync job reports drift it cannot repair.
- `pnpm catalog:sync`, like `pnpm pnpm:up` and `pnpm pnpm:export`, is the maintainer's to run; an agent runs it only when asked.[^owner]
- `rolldown-pnpm-config` ships an agent skill that pnpm links into `.claude/skills/rolldown-pnpm-config` (gitignored); it is the reference for the command's flags and reports.

See [the consumer catalog contract](../interfaces/silk-catalogs.md) for what a consumer may rely on and [purpose-scoped catalog naming](../conventions/purpose-scoped-catalogs.md) for the authoring rule.

[^plugin-config]: `../../packages/pnpm-plugin-silk/lib/build/pnpm-config.plugin.ts` — the `silk` catalog and the `sync` block
[^plugin-manifest]: `../../packages/pnpm-plugin-silk/package.json` — the `catalog:check` and `catalog:sync` scripts
[^root-manifest]: `../../package.json` — the root aliases for both scripts
[^catalog-sync-workflow]: `../../.github/workflows/catalog-sync.yml`
[^pre-push]: `../../.husky/pre-push`
[^vitest-setup]: `../../vitest.setup.ts` — `turbo run build --filter '@savvy-web/silk...'`
[^owner]: conversation with the repository owner, 2026-12-01

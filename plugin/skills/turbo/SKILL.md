---
name: turbo
description: >-
  Use when configuring Turborepo tasks, debugging a cache miss, choosing
  --affected or --filter, or reasoning about turbo.json dependsOn, inputs and
  outputs.
---

# Turborepo in the Silk monorepo

<!-- pluginfinity:only copilot -->
Pass `cwd`, the absolute path of the project root, to every savvy-mcp tool you call. On this host the server starts in the plugin directory. A call without `cwd` reads the wrong tree.
<!-- /pluginfinity:only -->

Diagnose with data, not guesswork. Turborepo's behavior is fully determined by the
task hash and the task graph; both are inspectable. Before you theorize about why a
cache missed or why a task ran, pull the actual hash contributors and the actual graph.

## Diagnose cache misses with turbo_inspect (don't hand-parse)

Call the `{{tool mcp__plugin_silk_savvy-mcp__turbo_inspect}}` MCP tool instead of hand-running
`turbo run … --dry`/`--summarize` and parsing the output yourself.

- `mode: "cache"` + a task name — returns, per package, a HIT/MISS verdict plus the
  exact hash contributors: the matched input files, the env vars that fed the hash,
  the external-dependency lockfile hashes, and the global hash. This is the fastest
  way to answer "why did this miss?" — compare the contributors between the two runs
  and the changed one is your culprit.
- `mode: "graph"` — returns the task graph and the critical path, so you can see what
  blocks what and where the long pole is before you try to parallelize.
- `mode: "affected"` — returns the changed-package set (what `--affected` would select)
  given the current working tree / base ref.

Reach for these first. Only fall back to raw `turbo … --dry=json` if you need a field
the tool does not surface.

## Decision trees

### I need to configure a task

- Does it depend on the SAME package's other tasks (e.g. `build` needs `codegen`)?
  → list the bare task name in `dependsOn`: `"dependsOn": ["codegen"]`.
- Does it depend on UPSTREAM packages' output (a library must build before its
  consumer)? → prefix with `^`: `"dependsOn": ["^build"]`.
- Does it produce files you want cached/restored? → declare them in `outputs`
  (omitting `outputs` caches logs only and restores nothing).
- Is it a long-running dev server or watcher? → `"persistent": true` (and usually
  `"cache": false`).
- Does it write nondeterministic output or have side effects (publish, deploy)? →
  `"cache": false`.
- [The turbo.json field reference](references/configuration.md) has every field.

### My cache isn't working

1. Run `{{tool mcp__plugin_silk_savvy-mcp__turbo_inspect}}` `mode: "cache"` for the task and read the
   contributors.
2. A different INPUT file hash → an unexpected file is in the task's input set; tighten
   `inputs`.
3. A different ENV var → declare it in the task's `env` (or `passThroughEnv` if it must
   not invalidate), or it leaked in via `globalEnv`.
4. A different GLOBAL hash → something in `globalDependencies`/`globalEnv` changed (a
   root `.env`, a root config). Narrow `globalDependencies`.
5. Different EXTERNAL-dep hash → the lockfile changed for a dependency that task uses.
6. [The caching page](references/caching.md) follows the hash end to end.

### Run only changed packages

- Default: `turbo run build --affected` — builds packages changed vs the base ref and
  their dependents. Use `mode: "affected"` to preview the set first.
- Target specific packages: `--filter=@savvy-web/cli` (add `...` for dependents/
  dependencies, e.g. `--filter=...@savvy-web/silk-effects`).
- CI should compare against the merge base, not a fixed branch; `--affected` handles
  the base detection.

### Speed up the build

1. `mode: "graph"` to find the critical path — the longest dependency chain is your
   ceiling; parallelizing off-path work won't help.
2. Tighten `inputs` so unrelated edits stop invalidating tasks (more cache HITs).
3. Make sure `outputs` are complete so restores actually skip work.
4. Use a "transit task" (an empty task that only fans out `dependsOn`) to express
   ordering without forcing serialization — see anti-patterns below.

## Anti-patterns

- **`build` where you meant `^build`** — bare `build` in `dependsOn` means "this
  package's own build," not upstream packages'. A consumer that lists `build` instead
  of `^build` won't wait for its libraries and will build against stale `dist`.
- **No transit task for parallel-with-correct-invalidation** — when you need ordering
  ("typecheck after all upstream builds") but not serialization, an empty transit task
  that only carries `dependsOn` lets independent work run in parallel while preserving
  correct invalidation. Stuffing the ordering into a real task over-serializes.
- **Root `.env` in the hash** — a checked-in or broadly-globbed root `.env` pulled into
  `globalDependencies` invalidates EVERY task on any env change. Scope env through
  per-task `env`/`passThroughEnv` instead.
- **`--parallel` misuse** — `--parallel` ignores the dependency graph and runs
  everything at once; correct only for independent tasks (lint across packages), wrong
  for anything with `dependsOn`, where it races against unbuilt upstreams.
- **`prebuild` lifecycle scripts** — npm's `pre`/`post` lifecycle hooks run outside
  Turbo's graph, so their work isn't hashed, cached, or ordered. Model the step as a
  real turbo task with its own `dependsOn`/`outputs` instead.
- **Overly broad `globalDependencies`** — globbing `**` or a whole config dir into
  `globalDependencies` makes unrelated edits bust every cache. List only the files that
  genuinely affect all tasks.
- **Missing `outputs`** — a task with no `outputs` caches its logs but restores no
  files, so a "HIT" still leaves you with no artifacts and downstream tasks rebuild.
  Declare every emitted dir/file.

## Silk conventions

- **Catalogs.** `@savvy-web/pnpm-plugin-silk` serves `catalog:lint` and the family
  catalog `catalog:silk`, each with a `:peers` companion. `effect`, `@effect/*`,
  `@effected/*` and the build toolchain (`tsdown`, `typescript`, `tsx`, …) come from
  `catalog:effected` (peers: `catalog:effected:peers`), supplied by
  `@effected/pnpm-plugin-effected`. Vitest and Vite come from `catalog:vitest` (peers:
  `catalog:vitest:peers`), supplied by `@vitest-agent/pnpm-plugin-vitest-agent`.
  A catalog change moves the lockfile, so it changes every task's external-dependency
  hash.
- **Nothing builds on install.** A `workspace:` dependency links to the package directory
  and resolves through its `exports` straight to `src/*.ts`, so no package carries a
  `prepare`, `build:dev` or `dist/dev` link. The root `prepare` stays `husky` and nothing
  else — never a build. Do not recommend adding one.
- **One `build` task.** Every package's `build` is `effected package build`, writing
  `dist/prod`; turbo's `build` dependsOn `types:check`, which dependsOn `^types:check`.
  Only a check that runs a built artifact needs a `pnpm build` first.

## Reference pages

Read a page only for the condition in its row.

| Page | Read it when |
| --- | --- |
| [Caching](references/caching.md) | A cache miss survives the checklist above, or you need how the hash is computed, local vs remote cache |
| [turbo.json configuration](references/configuration.md) | You write or review a `turbo.json` field: `tasks`, `dependsOn`, `outputs`, `inputs`, `cache`, `persistent`, `globalDependencies`, `globalEnv` |
| [Task-graph best practices](references/best-practices.md) | You design a task graph: `^build` vs `build`, transit tasks, where a step belongs |
| [Boundaries](references/boundaries.md) | You set up or debug `turbo boundaries`: package tags and who may depend on whom |
| [CI](references/ci.md) | You write or debug the CI job that runs turbo |
| [Environment hashing](references/environment.md) | An environment variable changes a task's output, or `env`, `passThroughEnv` or `globalEnv` is in question |
| [Filtering](references/filtering.md) | You choose or stack `--filter` and `--affected` selectors |
| [Watch and persistent tasks](references/watch.md) | You run `turbo watch` or configure a dev server or watcher task |

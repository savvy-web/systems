---
type: Module
title: mcp
description: The savvy-mcp server — a standalone, spawnable, tools-only MCP server serving Silk Suite tooling to coding agents as structured tools.
x-okfit-kind: package
resource: ../../packages/mcp
status: draft
tags: [architecture, tooling]
sources:
  - id: arch
    resource: ../../packages/mcp/src
  - id: mcp-manifest
    resource: ../../packages/mcp/package.json
  - id: main
    resource: ../../packages/mcp/src/main.ts
  - id: server
    resource: ../../packages/mcp/src/server.ts
  - id: tests
    resource: ../../packages/mcp/__test__
  - id: errors
    resource: ../../packages/mcp/src/errors.ts
  - id: repos-manage
    resource: ../../packages/mcp/src/tools/repos-manage.ts
  - id: layering
    resource: ../../packages/silk/__test__/package-layering.test.ts
  - id: toolkit
    resource: ../../packages/mcp/src/toolkit.ts
  - id: guard
    resource: ../../packages/mcp/src/guard.ts
generated:
  by: okfit/claude-code
  at: 2026-12-02T19:08:42Z
x-okfit-integrity:
  generated:
    body: 7b7308d665fbe28e
---

# mcp

## Boundary

`@savvy-web/mcp` (`packages/mcp`) owns the `savvy-mcp` binary: a long-lived MCP server, spawned alongside an agent in the project working directory and shared across Claude Code plugins. It exists to make Silk tooling cheaper for agents to consume than bash — structured JSON tool output instead of parsed console text.[^arch]

It is a tools-only server: one Effect `Layer`, a ten-tool `Toolkit` from `effect/ai` registered by `@effected/mcp-kit`'s `McpToolkit.layer` against its `McpStdio.layer` (core's `McpServer.layerStdio` with the kit's protocol defaults), zero resources, no MCP SDK, no zod. A success carries the typed result in `structuredContent` and the same object as JSON in `content[0].text`; there is no markdown or other text projection. Every tool serves an `outputSchema`: the four whose results are discriminated unions wrap them in `@effected/mcp-kit`'s `ToolOutputSchema.objectRooted`, since core serves one only for an object-rooted schema.[^server] Nine tools are `Tool.make` values, lenient toward extra arguments as a deliberate, conservative default; `repos_manage`, whose parameters are one struct per action, is a `McpToolkit.unionTool` served as a strict `oneOf` keyed by `action`, so a missing field or a stray key is rejected as invalid parameters before its handler runs — an `isError` result on `2025-11-25`/`2026-07-28`, a JSON-RPC `-32602` on `2025-06-18`.[^repos-manage] A declared failure is one of `McpToolError`'s members — `WorkspaceNotFound`, `EngineError`, `BiomeFailed`, or the kit's `ToolRefusal` (built with `ToolRefusal.refuse`) for a refusal that carries nothing beyond its message — and reaches the wire as `isError` text.[^errors] Tool logic comes from [`silk-effects`](silk-effects.md), the same business layer the `savvy` CLI uses; the tool files are glue. It is not a discovery host and carries no per-project gating — direction lives in the plugins that spawn it.[^arch] It is an L3 front end in the package layering, a peer of [`cli`](cli.md) that never imports it.[^arch]

The choice to build this server Effect-native, over `effect/ai`'s `McpServer` rather than the reference SDK, is recorded in [effect-native-mcp-server](../decisions/effect-native-mcp-server.md). The ten tools' individual contracts are documented from the consumer side in [savvy-mcp-tools](../interfaces/savvy-mcp-tools.md), and the shape every tool follows (Effect Schema as canon, the result schema as the whole wire contract, `Tool.make` with declared dependencies, read-only versus mutating annotation) is in [mcp-tool-authoring](../conventions/mcp-tool-authoring.md). This concept covers the module's boundary, ownership, and runtime wiring.

## Owner

Bound by [package-layering](../conventions/package-layering.md); shaped by [effect-native-mcp-server](../decisions/effect-native-mcp-server.md), [carrier-pattern-package-graph](../decisions/carrier-pattern-package-graph.md) and [front-ends-adopt-effected-kit](../decisions/front-ends-adopt-effected-kit.md).

## Entry points

The package follows the same `./main` contract as the CLI: `src/bin.ts` is the shebang shim, `src/main.ts` owns the process and is exported as `@savvy-web/mcp/main`, and `src/index.ts` is the side-effect-free barrel — it never exports `main`, so importing it registers no crash guards and imports no server graph.[^arch] `main()` is one `@effected/mcp-kit/guard` `McpGuard.run({ label: "savvy-mcp", host: process, load })` call, and the guard and an erased type are its only static imports. The guard registers `uncaughtException`/`unhandledRejection` listeners, then awaits `load`, which dynamically imports the whole server graph, resolves the project dir, and returns `ServerLayer(cwd, options)` with `NodeRuntime.runMain`; an import-time failure is reported on stderr by the guard instead of crashing before a handler exists, and a rejected `load` exits 1. The guard launches the layer through `McpStdio.launch`, which reports a launch failure on stderr, never onto the wire, with `McpStdio.teardown`, which maps stdin EOF — a clean disconnect — to exit 0.[^main] `main(options?: MainOptions)` takes an optional `distribution`; `ServerLayer(cwd, options?: ServerOptions)` renders it into `serverInfo.version` as `CURRENT_MCP_VERSION` plus `via <name> <version>`, which is how a server launched through silk's `savvy-mcp` shim names the carrier.[^main]

## The runtime layer

One long-lived service graph, built from `makeSilkRuntimeLayer(cwd)` and composed directly from silk-effects and `@effected/*` kit exports — both of which mcp may import, so the layering holds without indirection. The composition rests on one reference, one construction: the kit graph (`Workspaces.layerWithGitAndConfigDependenciesSubprocess({ cwd })`) mints a fresh layer per call, so it is bound to a `const` and provided once via `Layer.provideMerge`; layer memoization by reference then builds each kit service exactly once, root-bound to the resolved project dir.[^arch] Because these instances live as long as the process, caches (`Changesets.ConfigInspector`, `ToolDiscovery`'s binary-probe cache) are refreshed per call rather than per layer build.[^arch]

That graph reaches the handlers through MCP middleware, not `Layer.provide`. Since effect 4.1 a service a tool lists in its `dependencies` is a per-request `McpRequest<"Requires", S>` requirement, which only MCP middleware or the transport can meet; providing the runtime layer to the toolkit registration no longer discharges it. `SilkToolsLayer(cwd)` in `server.ts` therefore provides the toolkit registration with `@effected/mcp-kit`'s `McpToolkit.provideLifetime(makeSilkRuntimeLayer(cwd))`. The runtime builds once, so the process-lifetime instances (the `ConfigInspector` of savvy-web/systems#229 among them) are built exactly once, and every request gets what the runtime layer outputs and nothing else. `provideLifetime` takes those outputs as given, so `runtime.ts` narrows its platform passthrough with `Context.pick` to `FileSystem`, `Path` and `ChildProcessSpawner`; outputting the whole build context would carry its `Scope`, `Clock` and `Console` into every request.[^arch] `ServerLayer(cwd, options)` is `McpStdio.layer({ …, registrations: SilkToolsLayer(cwd, options.makeRuntime) })`. The toolkit registration, which carries the middleware layer, is passed as `registrations`, so it builds before the first request.[^server]

That startup runtime serves only the server's own workspace root. Each call's `cwd` selects the workspace it runs against: `ToolsLayer(cwd, makeRuntime?)` in `toolkit.ts` wraps each of the nine workspace tools (every tool but `biome_check`) in `guarded` from `src/guard.ts`, which resolves the workspace root of the call's `cwd`, or of the server's directory when the call omits it, with the startup runtime's `WorkspaceRoot`. A call whose root is the server's own keeps the startup runtime. A call whose root differs runs against a runtime built for that root by `makeRuntime(root)` (default `makeSilkRuntimeLayer`), merged over the request's context. Those runtimes are cached per root in one effect `LayerMap`, each built under `Layer.fresh` — required, since without it a sub-layer shared by reference with the startup runtime would be reused across roots, binding the other workspace's services to the server's root. `RuntimeFor` returns the map's `contextEffect` lease (`Effect<Context, never, Scope>`), and the guards hold that scope open for the whole handler run (`withRuntime`), so an entry's idle timer starts only after the call ends. An entry is finalized after 30 minutes idle, and every entry when the server shuts down. `ServerOptions.makeRuntime` threads a replacement through to `ToolsLayer`, which a test uses to count builds.[^toolkit][^guard]

An omitted `cwd` whose fallback, the server's own directory, is in no workspace fails the call with `cwdRequired(projectDir)` (`src/guard.ts`), a `WorkspaceNotFound` whose message names the directory and says the caller must pass `cwd` set to the project root. An explicit `cwd` that is in no workspace is not intercepted: the handler runs and reports its own not-found error. This is the Copilot case: Copilot starts the server in the plugin root, so a call there must carry `cwd`.[^guard]

`biome_check` is wrapped in `guardedUnrooted(cwd, runtimeFor, handler)` instead, whose handler takes `(payload, root)` and contains the run to `root`. An omitted `cwd` runs against the server's project directory and is never `cwdRequired`. When the server's own directory is in a workspace, the containment root stays that directory, so a `cwd` in another repository is still refused as escaping the workspace root (the sibling-worktree rule is unchanged). Only when the server's directory is in no workspace (the Copilot plugin root) and an explicit `cwd` is inside one does the call run with that workspace's root as its containment root and the runtime built for it. `biome_check` therefore lists `WorkspaceRoot` in its `dependencies`.[^toolkit][^guard]

`DepsRegen` is gated by silk's `SilkPublishability.layerAdaptive`, provided closer than the kit graph so it wins over the kit's npm-semantics default.[^arch]

## Root resolution

`main()` resolves its base directory through `@effected/kit`'s `LaunchContext.projectDir` by precedence first positional argument → `SAVVY_MCP_PROJECT_DIR` → `CLAUDE_PROJECT_DIR` → `process.cwd()`, skipping an empty value or an unsubstituted `${VAR}` placeholder — which some launch paths pass through literally. Only the single positional is offered, so a stray flag cannot become the project directory.[^main] Because dev tooling launches the server from `packages/mcp/` rather than the repo root, every workspace tool resolves the true workspace root by walking up from the call's `cwd`, or the base dir when the call omits it, via `WorkspaceRoot.find` before doing anything, so the tools work from any subdirectory — except `biome_check`, which needs no workspace, mutates, and resolves a containment root instead. That root selects the runtime the call runs against (see [The runtime layer](#the-runtime-layer)).[^arch][^guard]

## Plugin integration

A plugin declares the server via an `mcpServers` block in its `.claude-plugin/plugin.json` whose command runs a launcher that execs the project's own installed `savvy-mcp` binary, falling back to a one-off run of `@savvy-web/mcp` through the project's package manager (`pnpm dlx`, `yarn dlx`, `bunx`, else `npx --yes`; a bare `npx --yes` fails with `EBADDEVENGINES` in a project declaring `devEngines.packageManager`), and exports the project dir as both `CLAUDE_PROJECT_DIR` and `SAVVY_MCP_PROJECT_DIR`. The silk plugin (source `plugin/`, built for Claude Code and GitHub Copilot; see [silk-plugin](silk-plugin.md)) is the only plugin in this repository that does so. The launcher's fallback is pinned to `@savvy-web/mcp@<version>`, stamped from this package's `package.json` into the silk plugin's `bin/start-mcp.sh`. On Copilot the server starts at the plugin root and cannot learn the project, so the silk orientation tells the model to pass `cwd` to every tool, and `SERVER_INSTRUCTIONS` and every tool's `cwd` description say the same: `cwd` selects the workspace, and Copilot starts the server in the plugin root. Information lives in the server; direction lives in the plugin — a spawning plugin adds its own orientation hooks pointing the agent at the tools it should prefer, since the shared server carries every tool regardless of the current project.[^arch]

## Boundaries and invariants

- **`@savvy-web/mcp` imports neither `@savvy-web/cli` nor `@savvy-web/silk`.** All logic comes from silk-effects and the `@effected/*` kit; silk's package-layering test asserts the edge never exists.[^layering]
- **Only `main.ts` touches `process`.** It is the one file the `process` rules allow wholesale; `version.ts` is waived only for the single `process.env.__PACKAGE_VERSION__` token through `allowRules`, and `bin.ts` may not touch `process` at all. Everything below takes its facts as values; `__test__/boundaries.test.ts` pins it with `SourceBoundary`, and asserts the version token was actually waived.[^tests]
- **`src/index.ts` never exports `main`.**[^arch]
- **ESM-only, real Node process.** silk-effects is a normal runtime dependency here, not bundled — the same posture every package in the repo now holds, including `@savvy-web/silk`.[^arch]
- **`@effected/markdown` and `@effected/markdown-lint` are load-bearing dependencies with no importer.** They satisfy `@effected/changesets`' optional peers: importing silk-effects always loads `@effected/changesets/lint`, so under a strict resolver (pnpm `hoist=false`, Yarn PnP) an install of this package alone would fail with `ERR_MODULE_NOT_FOUND` without them. silk, cli, mcp and changelog all declare both, plus `@effected/jsonc`, `@effected/toml` and `@effected/yaml`, the optional peers of `@effected/markdown`'s front-matter modules. Every kit entry is `catalog:effected:exact` and the silk-effects edge `workspace:*`; see [silk](silk.md) and [tool-closure-exact-pins](../decisions/tool-closure-exact-pins.md).[^mcp-manifest]
- **Effect Schema is the only schema language.** Parameters, results, and the failure union are Effect `Schema`; the framework derives the wire JSON Schema. No zod, no bridge.[^arch]
- **stdout is the JSON-RPC wire; logs go to stderr; a non-JSON stdin line gets a `-32700` reply and the server keeps serving; a clean disconnect exits 0.** All four are `McpStdio`'s, pinned end to end by `__test__/e2e/server-lifecycle.e2e.test.ts` over `@effected/mcp-kit/testing`'s `McpProcess`/`McpProbe`, and in process over `McpHarness`, which every in-process server suite drives through the thin `__test__/utils/harness.ts` wrapper — there is no hand-ported harness. The one exception is `server.strict.test.ts`, which pins `Tool.Strict` on a fixture toolkit over core `effect/ai`'s in-memory `McpTest.makeClient` (protocols `McpStdio.protocols`, `2025-11-25`), since its subject is the registration, not stdio.[^tests]
- **Read-only is the convention; `biome_check`, `changeset_deps_regen`, and `repos_manage` are the three documented exceptions.** See [savvy-mcp-tools](../interfaces/savvy-mcp-tools.md).[^arch]
- **One runtime per workspace root.** The startup runtime is bound to the server's own root; a call whose `cwd` resolves to another root runs against that root's runtime from the `LayerMap` cache, built under `Layer.fresh`, finalized after 30 minutes idle or at shutdown. Never bind a call to the startup runtime when its root differs, and never drop `Layer.fresh`.[^toolkit]

## Related concepts

- [silk-effects](silk-effects.md) — the engine every tool handler delegates to
- [cli](cli.md) — the sibling L3 front end
- [effect-native-mcp-server](../decisions/effect-native-mcp-server.md) — why this server is Effect-native
- [savvy-mcp-tools](../interfaces/savvy-mcp-tools.md) — the ten tools' consumer-side contracts
- [mcp-tool-authoring](../conventions/mcp-tool-authoring.md) — how a tool is shaped and tested
- [package-layering](../conventions/package-layering.md) — the layering rule this package's non-import invariant enforces

[^arch]: `../../packages/mcp/src`
[^main]: `../../packages/mcp/src/main.ts`
[^server]: `../../packages/mcp/src/server.ts`
[^tests]: `../../packages/mcp/__test__`
[^errors]: `../../packages/mcp/src/errors.ts`
[^repos-manage]: `../../packages/mcp/src/tools/repos-manage.ts`
[^layering]: `../../packages/silk/__test__/package-layering.test.ts`
[^mcp-manifest]: `../../packages/mcp/package.json`
[^toolkit]: `../../packages/mcp/src/toolkit.ts`
[^guard]: `../../packages/mcp/src/guard.ts`

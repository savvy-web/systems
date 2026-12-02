/**
 * Where the ten tool values and their handlers meet: {@link SilkToolkit} is
 * the served toolkit a structural test can import with no bin and no platform
 * layer; {@link ToolsLayer} binds every handler to one project directory.
 *
 * @packageDocumentation
 */

import { Exclusive } from "@effected/kit";
import type { FileSystem, Path } from "effect";
import { Effect, Layer, LayerMap } from "effect";
import type { Tool } from "effect/ai";
import { Toolkit } from "effect/ai";
import type { ChildProcessSpawner } from "effect/process";

import type { RuntimeFor } from "./guard.js";
import { guarded, guardedUnrooted } from "./guard.js";
import type { McpServices } from "./runtime.js";
import { makeSilkRuntimeLayer } from "./runtime.js";
import { biomeCheckTool, handleBiomeCheck } from "./tools/biome-check.js";
import { changesetDepsDetectTool, handleChangesetDepsDetect } from "./tools/changeset-deps-detect.js";
import { changesetDepsRegenTool, handleChangesetDepsRegen } from "./tools/changeset-deps-regen.js";
import { changesetInspectTool, handleChangesetInspect } from "./tools/changeset-inspect.js";
import { changesetPreviewTool, handleChangesetPreview } from "./tools/changeset-preview.js";
import { changesetValidateTool, handleChangesetValidate } from "./tools/changeset-validate.js";
import { handleReposInspect, reposInspectTool } from "./tools/repos-inspect.js";
import { handleReposManage, reposManageTool } from "./tools/repos-manage.js";
import { handleTurboInspect, turboInspectTool } from "./tools/turbo-inspect.js";
import { handleWorkspaceInfo, workspaceInfoTool } from "./tools/workspace-info.js";

/**
 * The served tool record, keyed by wire name. Spelled out through the
 * exported `Toolkit.ToolsByName` (rather than inferred through
 * `Toolkit.make`) so the exported toolkit and handler layer have nameable
 * declaration types — inference reaches into silk-effects' unexported
 * `*Shape` interfaces and fails declaration emit (TS4023).
 *
 * @public
 */
export type SilkTools = Toolkit.ToolsByName<
	readonly [
		typeof workspaceInfoTool,
		typeof turboInspectTool,
		typeof changesetInspectTool,
		typeof changesetValidateTool,
		typeof changesetDepsDetectTool,
		typeof changesetPreviewTool,
		typeof changesetDepsRegenTool,
		typeof reposInspectTool,
		typeof reposManageTool,
		typeof biomeCheckTool,
	]
>;

/**
 * The ten savvy-mcp tools — seven read-only, three mutating (`biome_check`
 * with `write`/`unsafe`, `changeset_deps_regen`, `repos_manage`) — in the
 * order `tools/list` serves them.
 *
 * @public
 */
export const SilkToolkit: Toolkit.Toolkit<SilkTools> = Toolkit.make(
	workspaceInfoTool,
	turboInspectTool,
	changesetInspectTool,
	changesetValidateTool,
	changesetDepsDetectTool,
	changesetPreviewTool,
	changesetDepsRegenTool,
	reposInspectTool,
	reposManageTool,
	biomeCheckTool,
);

/**
 * How long an unused per-root runtime stays built before it is finalized.
 * Every runtime is also finalized when the server shuts down.
 */
const RUNTIME_IDLE_TIME_TO_LIVE = "30 minutes";

/**
 * The handler layer. `cwd` — the project directory `main.ts` resolved once at
 * startup — is the fallback target of a call that omits its own `cwd`. The
 * handlers' declared service dependencies are discharged per request by the
 * lifetime runtime `server.ts` builds for `cwd`; a call whose `cwd` resolves to
 * another workspace root instead runs against a runtime built for that root
 * (`makeRuntime(root)`, default {@link makeSilkRuntimeLayer}, built under
 * `Layer.fresh` so a layer shared by reference with the startup runtime is not
 * reused across roots), memoized per root
 * by one `LayerMap` and finalized when an entry idles out or the server shuts
 * down. Building the layer also mints the server's ONE `Exclusive` write lane,
 * so concurrent `biome_check` write passes are serialized per server.
 *
 * @param cwd - the server's project directory
 * @param makeRuntime - builds the runtime for one workspace root; tests count calls
 *
 * @public
 */
export const ToolsLayer = (
	cwd: string,
	makeRuntime: (
		root: string,
	) => Layer.Layer<
		McpServices,
		never,
		FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
	> = makeSilkRuntimeLayer,
): Layer.Layer<
	Tool.HandlersFor<SilkTools>,
	never,
	FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
> =>
	SilkToolkit.toLayer(
		Effect.gen(function* () {
			const biomeWriteLane = yield* Exclusive.make;
			const runtimes = yield* LayerMap.make((root: string) => Layer.fresh(makeRuntime(root)), {
				idleTimeToLive: RUNTIME_IDLE_TIME_TO_LIVE,
			});
			// Leased to the caller's scope, which spans the handler run: the idle timer starts when it closes.
			const runtimeFor: RuntimeFor = (root) => runtimes.contextEffect(root);
			return {
				workspace_info: guarded(cwd, runtimeFor, (params: Tool.Parameters<typeof workspaceInfoTool>) =>
					handleWorkspaceInfo(cwd, params),
				),
				turbo_inspect: guarded(cwd, runtimeFor, (params: Tool.Parameters<typeof turboInspectTool>) =>
					handleTurboInspect(cwd, params),
				),
				changeset_inspect: guarded(cwd, runtimeFor, (params: Tool.Parameters<typeof changesetInspectTool>) =>
					handleChangesetInspect(cwd, params),
				),
				changeset_validate: guarded(cwd, runtimeFor, (params: Tool.Parameters<typeof changesetValidateTool>) =>
					handleChangesetValidate(cwd, params),
				),
				changeset_deps_detect: guarded(cwd, runtimeFor, (params: Tool.Parameters<typeof changesetDepsDetectTool>) =>
					handleChangesetDepsDetect(cwd, params),
				),
				changeset_preview: guarded(cwd, runtimeFor, (params: Tool.Parameters<typeof changesetPreviewTool>) =>
					handleChangesetPreview(cwd, params),
				),
				changeset_deps_regen: guarded(cwd, runtimeFor, (params: Tool.Parameters<typeof changesetDepsRegenTool>) =>
					handleChangesetDepsRegen(cwd, params),
				),
				repos_inspect: guarded(cwd, runtimeFor, (params: Tool.Parameters<typeof reposInspectTool>) =>
					handleReposInspect(cwd, params),
				),
				repos_manage: guarded(cwd, runtimeFor, handleReposManage(cwd)),
				biome_check: guardedUnrooted(cwd, runtimeFor, (params: Tool.Parameters<typeof biomeCheckTool>, root: string) =>
					handleBiomeCheck(root, params, biomeWriteLane),
				),
			};
		}),
	);

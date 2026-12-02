/**
 * The per-call workspace resolution every workspace-bound tool goes through: the omitted-`cwd` guard and the per-root runtime.
 *
 * @remarks
 * A host can start the server somewhere that is not the user's project (GitHub
 * Copilot starts it in the plugin root), so the project directory `main.ts`
 * resolved may not be a workspace at all. A tool that falls back to it would
 * run against the wrong directory or fail with a bare "no workspace root"
 * message the caller cannot act on. {@link requireWorkspace} fails that one
 * case with a message that names the directory and tells the caller to pass
 * `cwd`. An explicit `cwd` is never checked here: it keeps each tool's own
 * resolution and its own error.
 *
 * @packageDocumentation
 */

import type { Remediation } from "@effected/kit";
import { ToolFailure } from "@effected/mcp-kit";
import { WorkspaceRoot } from "@effected/workspaces";
import type { Scope } from "effect";
import { Context, Effect, Option } from "effect";

import { WorkspaceNotFound } from "./errors.js";

/** The remediation a {@link WorkspaceNotFound} from the omitted-`cwd` guard carries. */
const CWD_REQUIRED_REMEDIATION: Remediation = {
	hint: "Call the tool again with cwd set to the project root: the absolute path of the directory that holds the workspace's package.json.",
};

/**
 * Build the {@link WorkspaceNotFound} for a server whose project directory is
 * not a workspace and whose caller passed no `cwd`.
 *
 * @public
 */
export const cwdRequired = (projectDir: string): WorkspaceNotFound =>
	new WorkspaceNotFound({
		cwd: projectDir,
		message: ToolFailure.message(
			`The server could not find a workspace in "${ToolFailure.truncate(projectDir)}", its project directory, and this call did not pass cwd. The caller must pass cwd set to the project root.`,
			CWD_REQUIRED_REMEDIATION,
		),
		remediation: CWD_REQUIRED_REMEDIATION,
	});

/** The `cwd` of a raw or decoded tool payload, when it is a string. */
const explicitCwdOf = (payload: unknown): string | undefined => {
	if (typeof payload !== "object" || payload === null) return undefined;
	const cwd = (payload as { readonly cwd?: unknown }).cwd;
	return typeof cwd === "string" ? cwd : undefined;
};

/**
 * Resolves the services for one workspace root, memoized per root by the
 * caller (`ToolsLayer` backs it with a `LayerMap`). The context is leased to
 * the surrounding scope: the entry's idle timer starts only when that scope
 * closes, so a caller holds the scope open for the whole handler run.
 */
export type RuntimeFor = (root: string) => Effect.Effect<Context.Context<never>, never, Scope.Scope>;

/** Run `effect` with the services of the runtime for `root`, leased for the whole run. */
const withRuntime = <A, E, R>(
	runtimeFor: RuntimeFor,
	root: string,
	effect: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, Exclude<R, Scope.Scope>> =>
	Effect.scoped(
		Effect.flatMap(runtimeFor(root), (runtime) =>
			Effect.updateContext(
				effect,
				(current: Context.Context<R>) => Context.merge(current, runtime) as Context.Context<R>,
			),
		),
	) as Effect.Effect<A, E, Exclude<R, Scope.Scope>>;

/**
 * Wrap a workspace-bound tool handler. Applied once per tool in `ToolsLayer`,
 * so no handler repeats the work:
 *
 * 1. The target is the call's `cwd`, or the server's project directory when
 *    the call omitted it. Its workspace root is found with the lifetime
 *    runtime's `WorkspaceRoot`, whose `find` walks up from any directory.
 * 2. An omitted `cwd` that is not in a workspace fails with
 *    {@link cwdRequired}. An explicit `cwd` that is not in a workspace runs
 *    the handler unchanged, so the tool reports its own not-found error.
 * 3. A root other than the server's own runs the handler with the services of
 *    a runtime built for that root (`runtimeFor`); the server's own root keeps
 *    the lifetime runtime built at startup.
 *
 * @param projectDir - the server's project directory
 * @param runtimeFor - the per-root runtime context, memoized
 * @param handler - the tool's handler, over decoded parameters or a raw payload
 */
export const guarded =
	<P, A, E, R>(projectDir: string, runtimeFor: RuntimeFor, handler: (payload: P) => Effect.Effect<A, E, R>) =>
	(payload: P): Effect.Effect<A, E | WorkspaceNotFound, R | WorkspaceRoot> =>
		Effect.gen(function* () {
			const explicit = explicitCwdOf(payload);
			const workspaceRoot = yield* WorkspaceRoot;
			const target = yield* Effect.option(workspaceRoot.find(explicit ?? projectDir));
			if (Option.isNone(target)) {
				if (explicit === undefined) return yield* cwdRequired(projectDir);
				return yield* handler(payload);
			}
			const own = yield* Effect.option(workspaceRoot.find(projectDir));
			if (Option.isSome(own) && own.value === target.value) return yield* handler(payload);
			return yield* withRuntime(runtimeFor, target.value, handler(payload));
		});

/**
 * Wrap `biome_check`, which needs no workspace and keeps its own containment
 * check. It runs against the server's project directory, as before, unless
 * the server's directory is not in a workspace (GitHub Copilot starts it in
 * the plugin root) and the call passes a `cwd` inside one: then the handler
 * gets that workspace's root as its containment root, and the runtime built
 * for it. A server inside a workspace never widens its containment root, so a
 * `cwd` in another repository is still refused.
 *
 * @param projectDir - the server's project directory
 * @param runtimeFor - the per-root runtime context, memoized
 * @param handler - the tool's handler, given the root to contain the run in
 */
export const guardedUnrooted =
	<P, A, E, R>(
		projectDir: string,
		runtimeFor: RuntimeFor,
		handler: (payload: P, root: string) => Effect.Effect<A, E, R>,
	) =>
	(payload: P): Effect.Effect<A, E, Exclude<R, Scope.Scope> | WorkspaceRoot> =>
		Effect.gen(function* () {
			const explicit = explicitCwdOf(payload);
			if (explicit === undefined) return yield* handler(payload, projectDir);
			const workspaceRoot = yield* WorkspaceRoot;
			const own = yield* Effect.option(workspaceRoot.find(projectDir));
			if (Option.isSome(own)) return yield* handler(payload, projectDir);
			const target = yield* Effect.option(workspaceRoot.find(explicit));
			if (Option.isNone(target)) return yield* handler(payload, projectDir);
			return yield* withRuntime(runtimeFor, target.value, handler(payload, target.value));
		}) as Effect.Effect<A, E, Exclude<R, Scope.Scope> | WorkspaceRoot>;

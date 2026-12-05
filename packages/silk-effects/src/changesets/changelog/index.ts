/**
 * Changesets API changelog formatter — the factory behind `\@savvy-web/changelog`
 *
 * This module is the factory a host (`\@savvy-web/changelog` under the
 * Changesets CLI) calls to build the value its `changelog` id default-exports.
 * There is deliberately no zero-config build here: a host must choose a
 * `changelogInfo` (see {@link changelogInfoFromEnv}) or knowingly go without
 * attribution. It implements the kit's
 * `ChangelogFunctions` contract (`\@effected/changesets`, structurally
 * identical to `\@changesets/types`' so it loads under `\@changesets/cli`), wiring the
 * Effect-based formatting pipeline into the async API that Changesets expects.
 *
 * @remarks
 * The module composes two Effect programs — {@link getReleaseLine} and
 * {@link getDependencyReleaseLine} — and runs each through one runtime per
 * {@link makeChangelogFunctions} call, holding a `GitHubService` over the
 * host-supplied `ChangelogInfo` (for commit metadata). Options are
 * validated at the boundary via `validateChangesetOptions` before being
 * passed to the formatters.
 *
 * ### Configuration
 *
 * Add the following to your `.changeset/config.json`:
 *
 * ```json
 * {
 *   "changelog": ["\@savvy-web/changelog", { "repo": "savvy-web/package-name" }]
 * }
 * ```
 *
 * The `repo` option is **required** and must be in `owner/repo` format.
 *
 * ### Pipeline
 *
 * 1. **Options validation** — the raw `options` object from the Changesets
 *    config is decoded through `ChangesetOptionsSchema`.
 * 2. **Release line formatting** — each changeset is formatted by
 *    `getReleaseLine`, which resolves GitHub metadata, parses sections,
 *    and produces structured markdown with attribution.
 * 3. **Dependency table formatting** — bulk dependency updates are
 *    formatted by `getDependencyReleaseLine` into a markdown table.
 *
 * @example Configuring in `.changeset/config.json`
 * ```json
 * {
 *   "$schema": "https://unpkg.com/\@changesets/config\@3.1.1/schema.json",
 *   "changelog": ["\@savvy-web/changelog", { "repo": "savvy-web/my-package" }],
 *   "commit": false,
 *   "access": "public"
 * }
 * ```
 *
 * @see {@link getReleaseLine} in `./getReleaseLine.ts` for individual changeset formatting
 * @see {@link getDependencyReleaseLine} in `./getDependencyReleaseLine.ts` for dependency table formatting
 */

import { ChangelogInfo, GitHubClient } from "@effected/github";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { FetchHttpClient } from "effect/http";

import { GitHubApiError } from "../errors.js";
import { validateChangesetOptions } from "../schemas/options.js";
import { GITHUB_UNCONFIGURED_OPERATION, GitHubService } from "../services/github.js";
import type { ChangesetLogModeValue } from "../utils/logger.js";
import { ChangesetLogMode, logWarning } from "../utils/logger.js";
import type { ChangelogFunctions } from "../vendor/types.js";
import { getDependencyReleaseLine as getDependencyReleaseLineEffect } from "./getDependencyReleaseLine.js";
import { getReleaseLine as getReleaseLineEffect } from "./getReleaseLine.js";

/**
 * The one warning a build with no `changelogInfo` gives, on its first lookup.
 *
 * @internal
 */
export const ATTRIBUTION_OFF_WARNING =
	"Changelog attribution is off: makeChangelogFunctions was given no changelogInfo, so no commit is looked up and lines render without PR links or author credit. Pass changelogInfo, for example Changesets.changelogInfoFromEnv(process.env) with GITHUB_TOKEN set.";

/**
 * The `GitHubService` a build with no `changelogInfo` gets: the first lookup
 * warns once, naming the cause, and every lookup fails with a
 * {@link GitHubApiError} whose `operation` marks it unconfigured, which the
 * formatter recovers from silently by omitting attribution — the same line
 * upstream renders when it has no token. Built per factory call, so "once"
 * means once per `ChangelogFunctions` object.
 *
 * @internal
 */
const makeGitHubUnavailable = (): Layer.Layer<GitHubService> => {
	let warned = false;
	return Layer.succeed(GitHubService, {
		getInfo: (params) =>
			Effect.suspend(() => {
				const warn = warned ? Effect.void : logWarning(ATTRIBUTION_OFF_WARNING);
				warned = true;
				return warn;
			}).pipe(
				Effect.andThen(
					Effect.fail(
						new GitHubApiError({
							operation: GITHUB_UNCONFIGURED_OPERATION,
							reason: `no GitHub client configured to look up commit ${params.commit}`,
						}),
					),
				),
			),
	});
};

/**
 * Options for {@link changelogInfoFromEnv}.
 *
 * @public
 */
export interface ChangelogInfoFromEnvOptions {
	/** The `User-Agent` the GitHub client sends. */
	readonly userAgent?: string | undefined;
}

/**
 * The GitHub API root for a GitHub Enterprise Server, or `undefined` for
 * github.com. `GITHUB_API_URL` is what Actions sets; `GITHUB_GRAPHQL_URL`
 * (`https://<host>/api/graphql`) is the variable `\@changesets/get-github-info`
 * documented, so it is honoured too, mapped to its REST root.
 *
 * @internal
 */
const baseUrlFromEnv = (env: Readonly<Record<string, string | undefined>>): string | undefined => {
	const api = env.GITHUB_API_URL;
	if (api) return api;
	const graphql = env.GITHUB_GRAPHQL_URL;
	if (graphql && graphql !== "https://api.github.com/graphql") return graphql.replace(/\/graphql\/?$/, "/v3");
	return undefined;
};

/**
 * Build the `changelogInfo` for {@link makeChangelogFunctions} from an
 * environment record, the way a host process finds its GitHub credentials.
 *
 * @remarks
 * Reads `GITHUB_TOKEN` (as `\@changesets/get-github-info` does) and the server
 * from `GITHUB_API_URL`, or `GITHUB_GRAPHQL_URL` mapped to its REST root, and
 * returns `ChangelogInfo.layer` over a token-authenticated `GitHubClient`.
 * Returns `undefined` when no token is set, which {@link makeChangelogFunctions}
 * treats as "attribution off" and reports once.
 *
 * The engine never reads `process.env` itself: the host passes its own
 * environment, at the moment it chooses, so one host's environment is never
 * baked into another's.
 *
 * @example
 * ```typescript
 * import { Changesets } from "\@savvy-web/silk-effects";
 *
 * export default Changesets.makeChangelogFunctions({
 *   changelogInfo: Changesets.changelogInfoFromEnv(process.env, { userAgent: "my-host" }),
 * });
 * ```
 *
 * @param env - The environment to read, typically the host's `process.env`
 * @param options - The client's user agent
 * @returns The `ChangelogInfo` layer, or `undefined` when `GITHUB_TOKEN` is unset or empty
 *
 * @public
 */
export function changelogInfoFromEnv(
	env: Readonly<Record<string, string | undefined>>,
	options: ChangelogInfoFromEnvOptions = {},
): Layer.Layer<ChangelogInfo> | undefined {
	const token = env.GITHUB_TOKEN;
	if (!token) return undefined;
	const baseUrl = baseUrlFromEnv(env);
	return ChangelogInfo.layer.pipe(
		Layer.provide(
			GitHubClient.layerFromToken({
				token: Redacted.make(token),
				...(options.userAgent === undefined ? {} : { userAgent: options.userAgent }),
				...(baseUrl === undefined ? {} : { baseUrl }),
			}).pipe(Layer.provide(FetchHttpClient.layer)),
		),
	);
}

/**
 * Options for {@link makeChangelogFunctions}.
 *
 * @public
 */
export interface MakeChangelogFunctionsOptions {
	/**
	 * How warnings are emitted. Omit to leave the {@link ChangesetLogMode}
	 * default (`"stderr"`) in force.
	 */
	readonly logMode?: ChangesetLogModeValue | undefined;
	/**
	 * Where commit metadata comes from: `\@effected/github`'s `ChangelogInfo`,
	 * typically `ChangelogInfo.layer` over a `GitHubClient` the host builds from
	 * its own token and server ({@link changelogInfoFromEnv} builds it from an
	 * environment record). Omit it and attribution is off: the first lookup
	 * warns once, naming the cause, and lines render without PR links or
	 * author credit — this engine reads no environment to find a token itself.
	 */
	readonly changelogInfo?: Layer.Layer<ChangelogInfo> | undefined;
}

/**
 * Build a Changesets `ChangelogFunctions` implementation bound to a warning
 * mode and a commit-metadata source.
 *
 * @remarks
 * This module is engine code and reads no environment; the host that installs
 * the functions (the `\@savvy-web/changelog` package under the changesets CLI)
 * decides the mode and builds the GitHub client from its own `process.env`
 * and passes both here. Each method validates options, runs the corresponding
 * Effect program on a runtime built once per call to this factory — so the
 * lookups the changesets engine starts concurrently share one `ChangelogInfo`
 * and are batched into one GraphQL query, as upstream's dataloader batches
 * them — and returns a `Promise<string>`.
 *
 * @param options - The warning mode and commit-metadata source to provide
 * @returns A `ChangelogFunctions` object for `.changeset/config.json`
 *
 * @public
 */
export function makeChangelogFunctions(options: MakeChangelogFunctionsOptions = {}): ChangelogFunctions {
	const github =
		options.changelogInfo === undefined
			? makeGitHubUnavailable()
			: GitHubService.layer.pipe(Layer.provide(options.changelogInfo));
	let runtime: ManagedRuntime.ManagedRuntime<GitHubService, never> | undefined;
	const run = <A, E>(program: Effect.Effect<A, E, GitHubService>): Promise<A> => {
		runtime ??= ManagedRuntime.make(github);
		return runtime.runPromise(
			options.logMode === undefined ? program : program.pipe(Effect.provideService(ChangesetLogMode, options.logMode)),
		);
	};

	return {
		getReleaseLine: async (changeset, versionType, options) =>
			run(
				Effect.gen(function* () {
					const opts = yield* validateChangesetOptions(options);
					return yield* getReleaseLineEffect(changeset, versionType, opts);
				}),
			),

		getDependencyReleaseLine: async (changesets, dependenciesUpdated, options) =>
			run(
				Effect.gen(function* () {
					const opts = yield* validateChangesetOptions(options);
					return yield* getDependencyReleaseLineEffect(changesets, dependenciesUpdated, opts);
				}),
			),
	};
}

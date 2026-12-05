/**
 * GitHub service for fetching commit metadata.
 *
 * Defines the {@link GitHubService} Effect service tag, its
 * `GitHubService.layer` production layer backed by `\@effected/github`'s
 * `ChangelogInfo`, and the {@link makeGitHubTest} helper for constructing deterministic test
 * layers.
 *
 * @remarks
 * The GitHub service is consumed by the changelog formatters to resolve
 * commit hashes into pull-request numbers, author usernames, and link URLs.
 * In production, `GitHubService.layer` calls the GitHub GraphQL API through
 * the kit's `ChangelogInfo`, whose `GitHubClient` (token and server) the host
 * supplies — the engine reads no environment. In tests, {@link makeGitHubTest}
 * returns canned responses from a `Map` keyed by commit hash.
 *
 * @see {@link GitHubService} for the Effect service tag
 * @see {@link GitHubServiceShape} for the service interface
 * @see {@link makeGitHubTest} for constructing test layers
 */

import type { ChangelogInfo } from "@effected/github";
import { Context, Effect, Layer } from "effect";

import { GitHubApiError } from "../errors.js";
import type { GitHubCommitInfo } from "../vendor/github-info.js";
import { getGitHubInfo } from "../vendor/github-info.js";

/**
 * The `operation` of the {@link GitHubApiError} a lookup fails with when the
 * changelog build was given no `changelogInfo`. The formatter recovers from it
 * silently, since the build has already warned once that attribution is off.
 *
 * @internal
 */
export const GITHUB_UNCONFIGURED_OPERATION = "changelogInfo:unconfigured";

/**
 * Service interface for GitHub API operations.
 *
 * Describes the single `getInfo` operation that resolves a commit hash to
 * its associated GitHub metadata (pull-request number, author, and links).
 *
 * @remarks
 * The `getInfo` method may fail with a {@link GitHubApiError} when the
 * GitHub API is unreachable or the commit is not found. Callers should
 * handle this error channel — the changelog formatters recover gracefully
 * by omitting attribution when the call fails.
 *
 * @public
 */
export interface GitHubServiceShape {
	/**
	 * Fetch commit metadata from the GitHub API.
	 *
	 * @param params - The commit hash and repository identifier. Must include
	 * `commit` (full SHA-1 hash) and `repo` (in `owner/repo` format).
	 * @returns An `Effect` that resolves to {@link GitHubCommitInfo} or fails with {@link GitHubApiError}
	 */
	readonly getInfo: (params: { commit: string; repo: string }) => Effect.Effect<GitHubCommitInfo, GitHubApiError>;
}

/**
 * Effect service tag for GitHub API operations.
 *
 * Provides dependency-injected access to GitHub commit metadata lookups.
 * Use `yield* GitHubService` inside an `Effect.gen` block to obtain the
 * service instance.
 *
 * @remarks
 * This tag follows the standard Effect `Context.Service` pattern. Two layers
 * are provided out of the box:
 *
 * - `GitHubService.layer` — production layer over `\@effected/github`'s `ChangelogInfo`
 * - {@link makeGitHubTest} — factory for deterministic test layers
 *
 * @example
 * ```typescript
 * import { Effect } from "effect";
 * import { GitHubService } from "\@savvy-web/changesets";
 *
 * const program = Effect.gen(function* () {
 *   const github = yield* GitHubService;
 *   const info = yield* github.getInfo({
 *     commit: "abc1234567890",
 *     repo: "savvy-web/changesets",
 *   });
 *   console.log(info.user, info.pull, info.links);
 * });
 *
 * // Provide the live layer over a token-authenticated client and run
 * const live = GitHubService.layer.pipe(
 *   Layer.provide(ChangelogInfo.layer),
 *   Layer.provide(GitHubClient.layerFromToken({ token: Redacted.make(token) })),
 *   Layer.provide(FetchHttpClient.layer),
 * );
 * Effect.runPromise(program.pipe(Effect.provide(live)));
 * ```
 *
 * @example Creating a test layer with canned responses
 * ```typescript
 * import { Effect } from "effect";
 * import type { GitHubCommitInfo } from "\@savvy-web/changesets";
 * import { GitHubService, makeGitHubTest } from "\@savvy-web/changesets";
 *
 * const testResponses = new Map<string, GitHubCommitInfo>([
 *   ["abc1234", { user: "octocat", pull: 42, links: { pull: "#42", user: "\@octocat" } }],
 * ]);
 *
 * const TestLayer = makeGitHubTest(testResponses);
 *
 * const program = Effect.gen(function* () {
 *   const github = yield* GitHubService;
 *   return yield* github.getInfo({ commit: "abc1234", repo: "owner/repo" });
 * });
 *
 * Effect.runPromise(program.pipe(Effect.provide(TestLayer)));
 * ```
 *
 * @see {@link GitHubServiceShape} for the service interface
 * @see {@link makeGitHubTest} for creating test layers
 *
 * @public
 */
export class GitHubService extends Context.Service<GitHubService, GitHubServiceShape>()("GitHubService") {
	/**
	 * Production layer for {@link GitHubService}.
	 *
	 * Resolves commit metadata through `\@effected/github`'s `ChangelogInfo`,
	 * captured once at build so lookups made through one built layer share its
	 * GraphQL batching. The token and server come from the `GitHubClient`
	 * under `ChangelogInfo.layer`; nothing is read from the environment.
	 *
	 * @remarks
	 * The changelog formatter's runtime (`makeChangelogFunctions`) builds this
	 * over the `ChangelogInfo` layer its host passes in.
	 *
	 * @example
	 * ```typescript
	 * import { Effect } from "effect";
	 * import { GitHubService } from "\@savvy-web/changesets";
	 *
	 * const program = Effect.gen(function* () {
	 *   const github = yield* GitHubService;
	 *   return yield* github.getInfo({ commit: "abc1234", repo: "owner/repo" });
	 * });
	 *
	 * Effect.runPromise(program.pipe(Effect.provide(GitHubService.layer), Effect.provide(ChangelogInfo.layerTest())));
	 * ```
	 *
	 * @public
	 */
	static readonly layer: Layer.Layer<GitHubService, never, ChangelogInfo> = Layer.effect(
		this,
		Effect.map(Effect.context<ChangelogInfo>(), (context) => ({
			getInfo: (params) => getGitHubInfo(params).pipe(Effect.provideContext(context)),
		})),
	);
}

/**
 * Create a test layer for {@link GitHubService} with pre-configured responses.
 *
 * Returns a `Layer` that resolves commit hashes from the provided `Map`.
 * Lookups for commits not present in the map fail with a
 * {@link GitHubApiError}.
 *
 * @remarks
 * This helper is the recommended way to test code that depends on
 * `GitHubService` without making real API calls. Provide the layer
 * via `Effect.provide` in your test setup.
 *
 * @param responses - A `Map` of full commit hash to {@link GitHubCommitInfo} objects
 * @returns A `Layer` providing the {@link GitHubService} with deterministic responses
 *
 * @example
 * ```typescript
 * import { Effect } from "effect";
 * import type { GitHubCommitInfo } from "\@savvy-web/changesets";
 * import { GitHubService, makeGitHubTest } from "\@savvy-web/changesets";
 *
 * const responses = new Map<string, GitHubCommitInfo>([
 *   ["abc1234", { user: "octocat", pull: 42, links: { pull: "#42", user: "\@octocat" } }],
 * ]);
 *
 * const TestGitHub = makeGitHubTest(responses);
 *
 * const program = Effect.gen(function* () {
 *   const github = yield* GitHubService;
 *   return yield* github.getInfo({ commit: "abc1234", repo: "owner/repo" });
 * });
 *
 * // In a Vitest test:
 * const result = await Effect.runPromise(program.pipe(Effect.provide(TestGitHub)));
 * // result.user === "octocat"
 * ```
 *
 * @public
 */
export function makeGitHubTest(responses: Map<string, GitHubCommitInfo>): Layer.Layer<GitHubService> {
	return Layer.succeed(GitHubService, {
		getInfo: (params) => {
			const info = responses.get(params.commit);
			if (info) {
				return Effect.succeed(info);
			}
			return Effect.fail(
				new GitHubApiError({
					operation: "getInfo",
					reason: `No mock response for commit ${params.commit}`,
				}),
			);
		},
	});
}

/**
 * `deps detect` command — read-only dependency-diff inspection.
 *
 * @remarks
 * A thin adapter over {@link Changesets.DepsRegen}: this command calls
 * `plan({ includeDevDeps: true, ... })` — the read-only path, so devDeps
 * stay in the diff and no file is written or deleted — then renders
 * `plan.toWrite`'s diffs either as structured JSON (one row per change) or
 * as ready-to-paste CSH005 markdown. No file writes.
 *
 * Defaults:
 * - `--from` → `git merge-base <baseBranch> HEAD`
 * - `--to`   → working tree (i.e., `HEAD` plus staged + unstaged + untracked).
 *
 * @example
 * ```bash
 * savvy changeset deps detect
 * savvy changeset deps detect --from HEAD~5 --to HEAD --json
 * savvy changeset deps detect --package @scope/foo --markdown
 * ```
 *
 * @internal
 */

import { resolve } from "node:path";
import type { ChangesetRenderError } from "@effected/changesets";
import { ChangesetFile } from "@effected/changesets";
import { CliExit, CliFormat } from "@effected/cli-kit";
import { Changesets } from "@savvy-web/silk-effects";
import { Effect, Option, Result } from "effect";
import { Command, Flag } from "effect/cli";
import { CommandError } from "../../../internal/command-error.js";
import { Report } from "../../../internal/report.js";

type WorkspaceDependencyDiff = Changesets.WorkspaceDependencyDiff;
const { DepsRegen, serializeDependencyTableToMarkdown } = Changesets;

/* v8 ignore start -- CLI option definitions */
const fromOption = Flag.String("from").pipe(
	Flag.withDescription("Older ref to diff from (defaults to merge-base with base branch)"),
	Flag.optional,
);
const toOption = Flag.String("to").pipe(
	Flag.withDescription("Newer ref to diff to (defaults to working tree)"),
	Flag.optional,
);
const cwdOption = Flag.Directory("cwd").pipe(
	Flag.withDescription("Project root (defaults to the current working directory)"),
	Flag.withDefault("."),
);
const packageOption = Flag.String("package").pipe(
	Flag.withDescription("Restrict output to a single workspace package"),
	Flag.optional,
);
const jsonOption = Flag.Boolean("json").pipe(Flag.withDescription("Emit JSON (default)"), Flag.withDefault(false));
const markdownOption = Flag.Boolean("markdown").pipe(
	Flag.withDescription("Emit one CSH005 markdown block per workspace package"),
	Flag.withDefault(false),
);
/* v8 ignore stop */

/**
 * Render a per-workspace diff as markdown — one frontmatter+section block
 * per affected workspace package, suitable for pasting into individual
 * `.changeset/*.md` files.
 *
 * @internal
 */
export function renderMarkdownBlocks(
	diffs: ReadonlyArray<WorkspaceDependencyDiff>,
): Result.Result<string, ChangesetRenderError> {
	return Result.map(
		Result.all(
			diffs.map((diff) =>
				ChangesetFile.renderResult({
					releases: new Map([[diff.package, "patch"]]),
					summary: `## Dependencies\n\n${serializeDependencyTableToMarkdown([...diff.rows])}`,
				}),
			),
		),
		(blocks) => blocks.join("\n"),
	);
}

/**
 * Handler exported for direct invocation in tests.
 *
 * @internal
 */
export function runDepsDetect(
	cwd: string,
	from: Option.Option<string>,
	to: Option.Option<string>,
	pkg: Option.Option<string>,
	json: boolean,
	markdown: boolean,
) {
	return Effect.gen(function* () {
		const service = yield* DepsRegen;

		const plan = yield* service
			.plan({
				cwd,
				includeDevDeps: true,
				...(Option.isSome(pkg) ? { package: pkg.value } : {}),
				...(Option.isSome(from) ? { from: from.value } : {}),
				...(Option.isSome(to) ? { to: to.value } : {}),
			})
			.pipe(
				// Any plan failure (git, IO, discovery, snapshot) exits non-zero; the
				// typed error still propagates for runMain to report.
				Effect.tapError(() => CliExit.set(1)),
			);

		const diffs = plan.toWrite.map((entry) => entry.diff);

		// Default to JSON when neither flag is set.
		const emitMarkdown = markdown && !json;

		if (emitMarkdown) {
			const rendered = yield* Effect.fromResult(renderMarkdownBlocks(diffs)).pipe(
				Effect.mapError((error) => CommandError.from(error, { message: "could not render the dependency changesets" })),
			);
			yield* Report.print([Report.verbatim(rendered)]);
			return;
		}

		yield* CliFormat.printJson(diffs);
	});
}

/* v8 ignore next 7 */
export const depsDetectCommand = Command.make(
	"detect",
	{
		from: fromOption,
		to: toOption,
		cwd: cwdOption,
		package: packageOption,
		json: jsonOption,
		markdown: markdownOption,
	},
	({ from, to, cwd, package: pkg, json, markdown }) =>
		// Root-bound per invocation to the parsed --cwd (see deps-regen for why).
		runDepsDetect(cwd, from, to, pkg, json, markdown).pipe(
			Effect.provide(Changesets.makeDepsRegenDefault({ cwd: resolve(cwd) })),
		),
).pipe(Command.withDescription("Compute the dependency diff between two refs"));

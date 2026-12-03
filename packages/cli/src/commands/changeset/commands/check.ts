/**
 * Check command -- full validation pipeline with human-readable output.
 *
 * Runs lint on all changeset files in a directory and reports a grouped
 * summary with pass/fail counts. Unlike the `lint` command, output is
 * formatted for human consumption rather than machine parsing.
 *
 * @remarks
 * The command resolves the directory argument, delegates to
 * {@link ChangesetLinter.validate}, groups the resulting
 * {@link LintMessage} objects by file path, and prints one section per file
 * (titled by the file, its findings as a position/rule/message table) plus a
 * GitHub Actions error annotation per finding, which only the Actions log
 * renders. Sets exit code 1 through `CliExit.set` when errors
 * are found.
 *
 * @example
 * ```bash
 * savvy changeset check .changeset
 * ```
 *
 * @internal
 */

import { resolve } from "node:path";
import { CliExit, Doc } from "@effected/cli-kit";
import { Changesets } from "@savvy-web/silk-effects";
import { Effect } from "effect";
import { Argument, Command } from "effect/cli";
import { CommandError } from "../../../internal/command-error.js";
import { DisplayPath } from "../../../internal/display-path.js";
import type { ReportEnv } from "../../../internal/report.js";
import { Report } from "../../../internal/report.js";
import { workspacePackageNames } from "../../../internal/workspace-package-names.js";
import type { CheckSection } from "../../check-section.js";

type LintMessage = Changesets.LintMessage;
const { ChangesetLinter } = Changesets;

/** The title `savvy check` gives this section. */
const SECTION_TITLE = "changesets";

/** The columns of a file's findings table. */
const FINDING_COLUMNS = [{ header: "position" }, { header: "rule" }, { header: "message" }] as const;

/* v8 ignore next */
const dirArg = Argument.Directory("dir").pipe(Argument.withDefault(".changeset"));

/**
 * The changeset check as a {@link CheckSection}: its blocks and verdict,
 * unprinted, for `savvy check` to fold into its one document.
 *
 * @remarks
 * One titled section per file with errors (its findings as a
 * position/rule/message table), each followed by one GitHub Actions error
 * annotation per finding, then the summary line. The annotations sit at the
 * top level of `blocks`, not inside the file sections: the kit draws an
 * annotation only at the top level, as a top-level section's child, or as a
 * direct child of a group's body, so this placement survives the caller
 * wrapping `blocks` in a collapsible.
 *
 * @param dir - Path to the changeset directory (resolved relative to cwd)
 * @returns The section; `verdict` is `failure` when any file has errors
 *
 * @internal
 */
export function changesetCheckSection(dir: string): Effect.Effect<CheckSection, CommandError> {
	return Effect.gen(function* () {
		const resolved = resolve(dir);
		const packages = yield* workspacePackageNames(resolved);
		const messages = yield* Effect.try({
			try: () => ChangesetLinter.validate(resolved, { packages }),
			catch: (e) => CommandError.from(e, { message: `could not validate the changesets in ${dir}` }),
		});

		const byFile = new Map<string, LintMessage[]>();
		for (const msg of messages) {
			const existing = byFile.get(msg.file);
			if (existing) {
				existing.push(msg);
			} else {
				byFile.set(msg.file, [msg]);
			}
		}

		if (messages.length === 0) {
			return {
				title: SECTION_TITLE,
				blocks: [Report.ok("All changeset files passed validation")],
				verdict: "success",
				fixedByInit: false,
			};
		}

		const cwd = resolve();
		const blocks = Doc.concat(
			...Array.from(byFile, ([file, fileMessages]) => {
				const display = DisplayPath.under(cwd, file);
				return [
					Doc.section(Doc.file(display), [
						Doc.table(
							FINDING_COLUMNS,
							fileMessages.map((msg) => [`${msg.line}:${msg.column}`, msg.rule, msg.message]),
						),
					]),
					...fileMessages.map((msg) =>
						Doc.annotation(
							{ level: "error", file: display, line: msg.line, col: msg.column, title: msg.rule },
							msg.message,
						),
					),
				];
			}),
			Report.fail(`${byFile.size} file(s) with errors, ${messages.length} error(s) found`),
		);
		return { title: SECTION_TITLE, blocks, verdict: "failure", fixedByInit: false };
	});
}

/**
 * Run the check validation pipeline on all changeset files in `dir` and
 * print {@link changesetCheckSection}'s blocks (no title heading: the
 * standalone `savvy changeset check` output). Sets exit code 1 through
 * `CliExit.set` when one or more errors are found.
 *
 * @param dir - Path to the changeset directory (resolved relative to cwd)
 * @returns An Effect that performs validation and prints the report
 *
 * @internal
 */
export function runChangesetCheck(dir: string): Effect.Effect<void, CommandError, CliExit | ReportEnv> {
	return Effect.gen(function* () {
		const section = yield* changesetCheckSection(dir);
		yield* Report.print(section.blocks);
		if (section.verdict === "failure") yield* CliExit.set(1);
	});
}

/* v8 ignore next 3 -- CLI registration; handler tested via runChangesetCheck */
export const checkCommand = Command.make("check", { dir: dirArg }, ({ dir }) => runChangesetCheck(dir)).pipe(
	Command.withDescription("Full changeset validation with summary"),
);

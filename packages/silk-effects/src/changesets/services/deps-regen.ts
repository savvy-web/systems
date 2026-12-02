/**
 * `Changesets.DepsRegen` service — lift the `deps regen` / `deps detect`
 * orchestration out of the CLI into a `Context.Service` with a
 * `plan()` / `execute()` split.
 *
 * @remarks
 * `plan()` computes the cumulative dependency diff (merge-base → working
 * tree by default, or between two explicit refs) by snapshotting both
 * sides through `@effected/workspaces`' `WorkspaceSnapshots`, which
 * resolves `catalog:` / `workspace:` specifiers against each ref's own
 * catalogs and package versions before diffing. It drops `devDependency`
 * rows (unless `includeDevDeps`), and returns a complete {@link RegenPlan}
 * (target filenames + stale-changeset deletes) WITHOUT touching the
 * filesystem. `execute()` applies a plan — writing the fresh changesets
 * first, then deleting the stale pure-dependency ones (so an interrupted
 * run loses nothing and is safely re-runnable).
 *
 * A pure dependency changeset is only ever a delete candidate when BOTH:
 * its package is in scope AND actually produced a fresh diff this run
 * (present in {@link RegenPlan.toWrite}), and the file was authored on
 * this branch rather than already committed at the merge-base ref. Either
 * gap silently destroyed a still-relevant release note before this was
 * fixed (#258) — a devDependency-only diff drops all its rows and was
 * never rewritten, and a changeset an earlier, already-merged PR
 * committed was swept away by an unrelated branch's regen run. The one
 * merge-base file a run ever deletes is a pending pure changeset it merged
 * into whose composed table came out empty.
 *
 * A package with a pending pure dependency changeset committed at the merge
 * base under its stable name gets ONE file, not a `-2` sibling: the run
 * merges into it, keeping the pending From (what the last release depended
 * on) and taking this branch's To (#932). See {@link RegenMerge}.
 *
 * This is the single source of truth for regen/detect: the CLI commands
 * and MCP tools are thin adapters over this service.
 *
 * @see {@link DepsRegen} for the service tag
 *
 */

import { basename, join, resolve } from "node:path";
import type { ChangesetRenderError, ReleaseType } from "@effected/changesets";
import { ChangesetFile } from "@effected/changesets";
import { Git } from "@effected/git";
import type {
	LockfileReaderShape,
	PublishabilityDetectorShape,
	WorkspaceCatalogsShape,
	WorkspaceDiscoveryFailure,
	WorkspaceDiscoveryShape,
	WorkspaceSnapshotAtFailure,
	WorkspaceSnapshotWorktreeFailure,
	WorkspaceSnapshotsShape,
	WorkspaceStateSnapshot,
	WorkspacesOptions,
} from "@effected/workspaces";
import {
	LockfileReader,
	PublishabilityDetector,
	WorkspaceCatalogs,
	WorkspaceDiscovery,
	WorkspaceSnapshots,
	Workspaces,
} from "@effected/workspaces";
import { Yaml } from "@effected/yaml";
import type { Path } from "effect";
import { Context, Data, Effect, FileSystem, Layer, Option, Result } from "effect";
import type { ChildProcessSpawner } from "effect/process";
import type { ChangesetConfigShape } from "../../services/ChangesetConfig.js";
import { ChangesetConfig } from "../../services/ChangesetConfig.js";
import { ChangesetConfigReader } from "../../services/ChangesetConfigReader.js";
import { SilkPublishability } from "../../services/SilkPublishability.js";
import type { GitError } from "../errors.js";
import { ChangesetIOError, HookReplayError } from "../errors.js";
import type { DependencyTableRow } from "../schemas/dependency-table.js";
import type { RegenMerge, RegenPlan, RegenResult } from "../schemas/deps-regen.js";
import type { WorkspaceDependencyDiff } from "../utils/dep-diff.js";
import { computeWorkspaceDependencyDiffs } from "../utils/dep-diff.js";
import {
	composeDependencyRows,
	parseDependencyTable,
	serializeDependencyTableToMarkdown,
	sortDependencyRows,
} from "../utils/dependency-table.js";
import { gitListChangesetFilesAtRef, gitMergeBase, gitResolveRef, gitShowFileAtRef } from "../utils/git.js";
import { parseKitMarkdown } from "../utils/markdown-emit.js";
import { listPublishablePackageNames } from "../utils/publishability.js";
import type { ConfigInspectorShape } from "./config-inspector.js";
import { ConfigInspector } from "./config-inspector.js";

export type { CoexistingChangeset, RegenDiffRow, RegenMerge, RegenPlan, RegenResult } from "../schemas/deps-regen.js";

/* ----------------------------------------------------------------- *
 * Changeset filename helpers (ported verbatim from the CLI command)
 * ----------------------------------------------------------------- */

/**
 * Derive a stable, package-derived `.changeset/*.md` basename for a pure
 * dependency changeset, replacing the earlier random
 * `<adjective>-<noun>-<verb>` slug.
 *
 * @remarks
 * A scoped `@scope/name` package joins its scope and name with `-` before
 * appending the `-deps.md` suffix (e.g. `@savvy-web/cli` →
 * `savvy-web-cli-deps.md`); an unscoped `name` package appends the suffix
 * directly. Any character outside `[a-z0-9-]` in the joined name — dots,
 * underscores, uppercase letters — is lowercased or replaced with `-`, and
 * runs of `-` collapse to one, so the result is always a safe, deterministic
 * filename that a stable-filename overwrite can target run after run.
 *
 * @param packageName - The workspace package name (e.g. `@savvy-web/cli`).
 * @returns The stable changeset basename, including the `.md` extension.
 * @internal
 */
export function depsChangesetFilename(packageName: string): string {
	const joined = packageName.startsWith("@") ? packageName.slice(1).replace("/", "-") : packageName;
	const sanitized = joined
		.toLowerCase()
		.replace(/[^a-z0-9-]+/g, "-")
		.replace(/-+/g, "-");
	return `${sanitized}-deps.md`;
}

/**
 * Extract `configDependencies` (name → declared version, integrity stripped)
 * from a `pnpm-workspace.yaml` text. Anything unparseable or absent reads as
 * "nothing declared" — the guard built on this can only ever be as strict as
 * the committed evidence.
 *
 * @internal
 */
const declaredConfigDependencies = (text: Option.Option<string>): Effect.Effect<Readonly<Record<string, string>>> =>
	Effect.gen(function* () {
		if (Option.isNone(text)) return {};
		const doc = yield* Yaml.parse(text.value).pipe(Effect.orElseSucceed(() => undefined));
		if (typeof doc !== "object" || doc === null) return {};
		const raw = (doc as { configDependencies?: unknown }).configDependencies;
		if (typeof raw !== "object" || raw === null) return {};
		const out: Record<string, string> = {};
		for (const [name, spec] of Object.entries(raw as Record<string, unknown>)) {
			if (typeof spec !== "string") continue;
			const plus = spec.indexOf("+");
			out[name] = plus === -1 ? spec : spec.slice(0, plus);
		}
		return out;
	});

/**
 * Fail with {@link HookReplayError} unless every config dependency `declared`
 * at `ref` is recorded in `snapshot.hookReplays` at the declared version.
 *
 * @remarks
 * Catalogs injected by a config-dependency hook (`catalog:*:peers`) leave no
 * lockfile trace, so a snapshot taken through a NON-replaying
 * `ConfigDependencyHooks` layer answers them from nothing on both sides and a
 * real floor change produces no `peerDependency` row (savvy-web/systems#674).
 * The kit's replaying layers record every declared dependency in
 * `hookReplays` (and fail typed when one cannot be resolved), so a declared
 * name missing from the record means the graph is mis-wired — the one
 * failure a downstream can detect without replaying anything itself. A ref
 * that declares nothing has nothing to check; a snapshot decoded from a
 * pre-`hookReplays` payload never reaches here (`plan()` reads fresh).
 *
 * @internal
 */
const assertHooksReplayed = (
	ref: string,
	declared: Readonly<Record<string, string>>,
	snapshot: WorkspaceStateSnapshot,
): Effect.Effect<void, HookReplayError> => {
	const replays = snapshot.hookReplays ?? {};
	const missing = Object.entries(declared)
		.filter(([name, version]) => replays[name] !== version)
		.map(([name]) => name);
	return missing.length === 0 ? Effect.void : Effect.fail(new HookReplayError({ ref, declared, missing }));
};

/**
 * Strict detection of "pure dependency changesets" per the documented
 * rules: single-package frontmatter, single `## Dependencies` heading,
 * no other body content beyond that section.
 *
 * @param content - Raw `.changeset/*.md` file contents.
 * @returns `{ isPure, package }` — `isPure` is `true` only for a
 *   single-package, Dependencies-only changeset; `package` is the sole
 *   frontmatter package name (or `null` when not pure).
 *
 * @public
 */
export function isPureDependencyChangeset(content: string): { isPure: boolean; package: string | null } {
	// Split frontmatter from body.
	const fmMatch = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
	if (!fmMatch) return { isPure: false, package: null };
	const frontmatter = fmMatch[1] as string;
	const body = (fmMatch[2] ?? "").trim();

	// Parse single-package frontmatter — accepts `"@pkg": bump` lines only.
	const fmLines = frontmatter.split(/\r?\n/).filter((l) => l.trim().length > 0 && !/^\s*#/.test(l));
	if (fmLines.length !== 1) return { isPure: false, package: null };
	const pkgLine = fmLines[0] as string;
	const pkgMatch = pkgLine.match(/^\s*["']?([^"':\s]+)["']?\s*:\s*([a-z]+)\s*$/);
	if (!pkgMatch) return { isPure: false, package: null };
	const pkg = pkgMatch[1] as string;

	// Body must start with `## Dependencies` (allow leading blank lines).
	const bodyTrimmed = body.replace(/^\s+/, "");
	if (!/^## Dependencies\b/.test(bodyTrimmed)) return { isPure: false, package: null };

	// Body must contain no other `##` headings.
	const h2Matches = bodyTrimmed.match(/^## /gm) ?? [];
	if (h2Matches.length !== 1) return { isPure: false, package: null };

	// Body must contain no `#` headings.
	if (/^# /m.test(bodyTrimmed)) return { isPure: false, package: null };

	return { isPure: true, package: pkg };
}

/**
 * List `.changeset/*.md` files (excluding `README.md`) in `changesetDir`.
 * A missing directory is today's behavior for "no changesets yet" and
 * resolves to an empty list; any OTHER failure (e.g. a directory that
 * exists but cannot be read) is a loud {@link ChangesetIOError} — an
 * unreadable `.changeset` dir must not silently masquerade as "no
 * changesets".
 */
const listChangesetFiles = (
	fs: FileSystem.FileSystem,
	changesetDir: string,
): Effect.Effect<ReadonlyArray<string>, ChangesetIOError> =>
	fs.readDirectory(changesetDir).pipe(
		Effect.map((names) =>
			names.filter((f) => f.endsWith(".md") && f !== "README.md").map((f) => join(changesetDir, f)),
		),
		Effect.catch((e) =>
			// v4 FileSystem failures arrive as PlatformError wrapping a SystemError
			// whose _tag carries the normalized reason ("NotFound" et al.).
			e._tag === "PlatformError" && e.reason._tag === "NotFound"
				? Effect.succeed([] as ReadonlyArray<string>)
				: Effect.fail(new ChangesetIOError({ path: changesetDir, operation: "list", reason: String(e) })),
		),
	);

/**
 * Pure-dependency changesets found in `changesetDir`. An individual file
 * that cannot be read (e.g. removed mid-scan, permission race) is skipped —
 * today's semantics — while a failure to list the directory itself
 * propagates as a loud {@link ChangesetIOError}.
 */
const findPureDependencyChangesets = (
	fs: FileSystem.FileSystem,
	changesetDir: string,
): Effect.Effect<ReadonlyArray<{ readonly file: string; readonly package: string }>, ChangesetIOError> =>
	Effect.gen(function* () {
		const files = yield* listChangesetFiles(fs, changesetDir);
		const result: Array<{ file: string; package: string }> = [];
		for (const file of files) {
			const content = yield* fs.readFileString(file).pipe(Effect.option);
			if (Option.isNone(content)) continue;
			const detection = isPureDependencyChangeset(content.value);
			if (detection.isPure && detection.package) {
				result.push({ file, package: detection.package });
			}
		}
		return result;
	});

/**
 * Every package name a changeset's YAML frontmatter releases, parsed with the
 * same lenient `"@pkg": bump` line grammar {@link isPureDependencyChangeset}
 * uses. A file with no frontmatter, or one whose lines all fail the grammar,
 * yields an empty list — this feeds an informational surface, so lenient
 * degradation beats a typed failure.
 *
 * @param content - Raw `.changeset/*.md` file contents.
 *
 * @public
 */
export function parseChangesetPackages(content: string): ReadonlyArray<string> {
	const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
	if (!fmMatch) return [];
	const packages: string[] = [];
	for (const line of (fmMatch[1] as string).split(/\r?\n/)) {
		if (line.trim().length === 0 || /^\s*#/.test(line)) continue;
		const m = line.match(/^\s*["']?([^"':\s]+)["']?\s*:\s*([a-z]+)\s*$/);
		if (m) packages.push(m[1] as string);
	}
	return packages;
}

/**
 * Whether `content` carries a `## Dependencies` heading OUTSIDE fenced code
 * blocks. A prose changeset that DOCUMENTS the changeset format quotes the
 * heading inside a ``` fence; a fence-blind regex misreads that file as a
 * dependency changeset (classified mixed, dropped from the coexisting
 * bucket). Tracks CommonMark fence state: an opening run of 3+ backticks or
 * tildes (a backtick fence's info string may not contain a backtick) is
 * closed only by a run of the same character, at least as long, with nothing
 * else on the line.
 */
function containsDependenciesHeading(content: string): boolean {
	let fence: { readonly char: string; readonly length: number } | null = null;
	for (const line of content.split(/\r?\n/)) {
		const match = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
		if (match) {
			const run = match[1] as string;
			const char = run.charAt(0);
			const trailing = match[2] as string;
			if (fence === null) {
				if (char === "~" || !trailing.includes("`")) {
					fence = { char, length: run.length };
					continue;
				}
			} else if (char === fence.char && run.length >= fence.length && trailing.trim() === "") {
				fence = null;
				continue;
			}
		}
		if (fence === null && /^## Dependencies\b/.test(line)) return true;
	}
	return false;
}

/**
 * Prose-only changesets (no `## Dependencies` heading at all) found in
 * `changesetDir`, each with the packages its frontmatter releases. These are
 * the files a regen run never touches — surfaced so the result can account
 * for them instead of leaving them invisible (#279). Same
 * skip-unreadable-file / loud-list-failure semantics as
 * {@link findPureDependencyChangesets}.
 */
const findProseChangesets = (
	fs: FileSystem.FileSystem,
	changesetDir: string,
): Effect.Effect<
	ReadonlyArray<{ readonly file: string; readonly packages: ReadonlyArray<string> }>,
	ChangesetIOError
> =>
	Effect.gen(function* () {
		const files = yield* listChangesetFiles(fs, changesetDir);
		const result: Array<{ file: string; packages: ReadonlyArray<string> }> = [];
		for (const file of files) {
			const content = yield* fs.readFileString(file).pipe(Effect.option);
			if (Option.isNone(content)) continue;
			// Prose-only = no Dependencies heading anywhere (outside code fences).
			// Pure and mixed dependency changesets are already accounted for by
			// the other buckets.
			if (containsDependenciesHeading(content.value)) continue;
			result.push({ file, packages: parseChangesetPackages(content.value) });
		}
		return result;
	});

/**
 * Mixed dependency changesets (have a `## Dependencies` heading but fail
 * the strict pure-changeset test) found in `changesetDir`. Same
 * skip-unreadable-file / loud-list-failure semantics as
 * {@link findPureDependencyChangesets}.
 */
const findMixedDependencyChangesets = (
	fs: FileSystem.FileSystem,
	changesetDir: string,
): Effect.Effect<ReadonlyArray<string>, ChangesetIOError> =>
	Effect.gen(function* () {
		const files = yield* listChangesetFiles(fs, changesetDir);
		const result: string[] = [];
		for (const file of files) {
			const content = yield* fs.readFileString(file).pipe(Effect.option);
			if (Option.isNone(content)) continue;
			// Mixed = has a `## Dependencies` heading (outside code fences) but
			// doesn't pass the strict test.
			if (containsDependenciesHeading(content.value) && !isPureDependencyChangeset(content.value).isPure) {
				result.push(file);
			}
		}
		return result;
	});

/**
 * Render a single-package dependency changeset: the branch diff at `patch`,
 * or, for an entry merging into a pending changeset, its composed rows at
 * the merged bump. Rows are already resolved (per-side, inside
 * {@link computeWorkspaceDependencyDiffs}) and devDep-filtered.
 */
function renderChangesetContent(
	diff: WorkspaceDependencyDiff,
	merge: RegenMerge | undefined,
): Result.Result<string, ChangesetRenderError> {
	const table = serializeDependencyTableToMarkdown([...(merge?.rows ?? diff.rows)]);
	return ChangesetFile.renderResult({
		releases: new Map([[diff.package, merge?.bump ?? "patch"]]),
		summary: `## Dependencies\n\n${table}`,
	});
}

/** Release types in ascending order, for "the larger of two bumps". */
const BUMP_RANK: Readonly<Record<ReleaseType, number>> = { none: 0, patch: 1, minor: 2, major: 3 };

/** The larger of `patch` and every given release type, as a bump a dependency changeset can carry. */
const largestBump = (types: ReadonlyArray<ReleaseType | undefined>): RegenMerge["bump"] => {
	let bump: RegenMerge["bump"] = "patch";
	for (const type of types) {
		if (type !== undefined && type !== "none" && BUMP_RANK[type] > BUMP_RANK[bump]) bump = type;
	}
	return bump;
};

/**
 * Read `content` as a pending pure dependency changeset for `pkg`: its
 * release type and its dependency rows, or `Option.none()` when it is not one
 * this run can merge into — not pure, another package's, unparseable, with no
 * dependency table, a table the strict changelog grammar refuses, or two rows
 * for one `dependency + type` key. Every `none` keeps the file on the
 * never-overwrite path.
 *
 * @internal
 */
export function readPendingDependencyChangeset(
	content: string,
	pkg: string,
): Option.Option<{ readonly bump: ReleaseType; readonly rows: ReadonlyArray<DependencyTableRow> }> {
	const detection = isPureDependencyChangeset(content);
	if (!detection.isPure || detection.package !== pkg) return Option.none();
	const parsed = ChangesetFile.parseResult(content);
	if (Result.isFailure(parsed)) return Option.none();
	const bump = parsed.success.releases.get(pkg);
	if (bump === undefined) return Option.none();
	const rows: DependencyTableRow[] = [];
	try {
		for (const node of parseKitMarkdown(parsed.success.summary).children) {
			if (node.type === "table") rows.push(...parseDependencyTable(node));
		}
	} catch {
		// The kit parse and the strict table grammar throw on malformed input.
		return Option.none();
	}
	if (rows.length === 0) return Option.none();
	const keys = new Set(rows.map((row) => `${row.dependency}\0${row.type}`));
	if (keys.size !== rows.length) return Option.none();
	return Option.some({ bump, rows });
}

/**
 * Options for {@link DepsRegenShape.plan}.
 *
 * @public
 */
export interface DepsRegenOptions {
	/** Project root (containing `.changeset/`). */
	readonly cwd: string;
	/** Override the base branch used to compute the merge-base when `from` is omitted. */
	readonly base?: string;
	/** Restrict regeneration to a single workspace package. Unioned with {@link DepsRegenOptions.packages}. */
	readonly package?: string;
	/**
	 * Restrict regeneration to these workspace packages. Like `package`, an
	 * explicit target bypasses the versionable gate but NOT the changeset
	 * ignore list. Unioned with `package` when both are set.
	 */
	readonly packages?: ReadonlyArray<string>;
	/**
	 * Drop these packages from scope entirely — no changesets are written for
	 * them and none of their stale pure-dependency changesets are deleted.
	 * Applies to both repo-wide and explicitly-targeted runs (exclude wins).
	 */
	readonly exclude?: ReadonlyArray<string>;
	/**
	 * When `true`, retain `devDependency` rows (the `deps detect` path);
	 * when falsy (the `deps regen` default), drop them unconditionally.
	 * Protocol resolution runs regardless.
	 */
	readonly includeDevDeps?: boolean;
	/**
	 * Older ref to diff from. Defaults to `git merge-base <base branch> HEAD`.
	 */
	readonly from?: string;
	/**
	 * Newer ref to diff to. Defaults to the working tree (staged + unstaged
	 * + untracked) via `WorkspaceSnapshots.worktree`.
	 */
	readonly to?: string;
}

/**
 * Every failure {@link DepsRegenShape.plan} can surface: this package's
 * {@link GitError} (merge-base resolution) and {@link ChangesetIOError}
 * (an unreadable `.changeset` directory), plus `@effected/workspaces`'
 * typed discovery and snapshot failures (a snapshot read failing for
 * either ref, a catalog-assembly failure, or an unfindable root).
 *
 * @public
 */
export type DepsRegenPlanError =
	| GitError
	| ChangesetIOError
	| HookReplayError
	| WorkspaceDiscoveryFailure
	| WorkspaceSnapshotAtFailure
	| WorkspaceSnapshotWorktreeFailure;

/**
 * One completed filesystem step of {@link DepsRegenShape.execute}, reported to
 * {@link DepsRegenExecuteOptions.onStep} as it lands.
 *
 * @remarks
 * `Written` fires right after a fresh changeset is written; `Deleted` right
 * after a stale one is removed. A tolerated delete failure fires nothing, so
 * the steps are exactly what reached disk, in order.
 *
 * @public
 */
export type RegenStep = Data.TaggedEnum<{
	/** A fresh dependency changeset was written at `file`. */
	readonly Written: { readonly file: string };
	/** A stale pure dependency changeset at `file` was removed. */
	readonly Deleted: { readonly file: string };
}>;

const RegenStep = Data.taggedEnum<RegenStep>();

/**
 * Options for {@link DepsRegenShape.execute}.
 *
 * @typeParam R - Services the `onStep` callback requires.
 *
 * @public
 */
export interface DepsRegenExecuteOptions<R = never> {
	/**
	 * Called after each completed step, in order, before the next one starts —
	 * so a caller can report progress that survives a later failure.
	 */
	readonly onStep?: (step: RegenStep) => Effect.Effect<void, never, R>;
}

/**
 * Effect service interface for the deps regen/detect orchestration.
 *
 * @public
 */
export interface DepsRegenShape {
	/**
	 * Compute a complete {@link RegenPlan}. Read-only against the filesystem:
	 * only inspects the existing `.changeset/*.md` files to detect
	 * stale/mixed changesets.
	 *
	 * @param options - See {@link DepsRegenOptions}.
	 * @returns An Effect yielding the plan, or failing with
	 *   {@link DepsRegenPlanError}.
	 */
	readonly plan: (options: DepsRegenOptions) => Effect.Effect<RegenPlan, DepsRegenPlanError, never>;
	/**
	 * Apply a {@link RegenPlan}: write fresh changesets first, then delete
	 * stale ones. Writes fail loudly with {@link ChangesetIOError}; deletion
	 * failures are tolerated (skip-and-continue) so an interrupted run stays
	 * safely re-runnable.
	 *
	 * @param plan - The plan produced by {@link DepsRegenShape.plan}.
	 * @param options - See {@link DepsRegenExecuteOptions}; `onStep` reports
	 *   each write and successful delete as it lands.
	 * @returns An Effect yielding a {@link RegenResult}.
	 */
	readonly execute: <R = never>(
		plan: RegenPlan,
		options?: DepsRegenExecuteOptions<R>,
	) => Effect.Effect<RegenResult, ChangesetIOError, R>;
}

/**
 * Effect service tag for {@link DepsRegenShape}.
 *
 * @example
 * ```typescript
 * import { Effect } from "effect";
 * import { Changesets } from "@savvy-web/silk-effects";
 *
 * const program = Effect.gen(function* () {
 *   const svc = yield* Changesets.DepsRegen;
 *   const plan = yield* svc.plan({ cwd: process.cwd() });
 *   return yield* svc.execute(plan);
 * });
 * ```
 *
 * @public
 */
export class DepsRegen extends Context.Service<DepsRegen, DepsRegenShape>()("Changesets/DepsRegen") {
	/**
	 * Production layer for {@link DepsRegen}.
	 *
	 * Requires `WorkspaceSnapshots`, `WorkspaceDiscovery`, `WorkspaceCatalogs`,
	 * `LockfileReader`, `PublishabilityDetector` (all from `@effected/workspaces`),
	 * `Git` (from `@effected/git`, backing merge-base resolution),
	 * {@link ConfigInspector}, {@link ChangesetConfig}, and
	 * `FileSystem.FileSystem` (resolved once at construction and closed over by
	 * the shape, keeping `plan`/`execute` themselves requirement-free).
	 *
	 * `WorkspaceCatalogs` and `LockfileReader` must be the SAME instances the
	 * provided `WorkspaceSnapshots` reads its worktree through (one shared kit
	 * graph, as `Workspaces.*` composites give): `plan` refreshes them before
	 * snapshotting the worktree so a long-lived host never diffs against a
	 * memo from an earlier call (savvy-web/systems#715).
	 *
	 * @public
	 */
	static readonly layer: Layer.Layer<
		DepsRegen,
		never,
		| WorkspaceSnapshots
		| ConfigInspector
		| WorkspaceDiscovery
		| WorkspaceCatalogs
		| LockfileReader
		| PublishabilityDetector
		| ChangesetConfig
		| Git
		| FileSystem.FileSystem
	> = Layer.effect(
		this,
		Effect.gen(function* () {
			const snapshots = yield* WorkspaceSnapshots;
			const inspector = yield* ConfigInspector;
			const discovery = yield* WorkspaceDiscovery;
			const catalogs = yield* WorkspaceCatalogs;
			const lockfiles = yield* LockfileReader;
			const detector = yield* PublishabilityDetector;
			const config = yield* ChangesetConfig;
			const fs = yield* FileSystem.FileSystem;
			const git = yield* Git;
			return makeShape(
				snapshots,
				inspector,
				discovery,
				{ catalogs, lockfiles },
				detector,
				config,
				fs,
				Layer.succeed(Git, git),
			);
		}),
	);
}

/* ----------------------------------------------------------------- *
 * Batteries-included default layer
 * ----------------------------------------------------------------- */

/**
 * Build a {@link DepsRegenShape} that closes over already-resolved service
 * implementations, keeping the public `plan`/`execute` signatures
 * requirement-free (`R = never`).
 */
function makeShape(
	snapshots: WorkspaceSnapshotsShape,
	inspector: ConfigInspectorShape,
	discovery: WorkspaceDiscoveryShape,
	worktreeMemos: { readonly catalogs: WorkspaceCatalogsShape; readonly lockfiles: LockfileReaderShape },
	detector: PublishabilityDetectorShape,
	config: ChangesetConfigShape,
	fs: FileSystem.FileSystem,
	provideGit: Layer.Layer<Git>,
): DepsRegenShape {
	const provideDetector = Layer.succeed(PublishabilityDetector, detector);
	const fileExists = (p: string): Effect.Effect<boolean> => fs.exists(p).pipe(Effect.orElseSucceed(() => false));

	const plan = (options: DepsRegenOptions): Effect.Effect<RegenPlan, DepsRegenPlanError, never> =>
		Effect.gen(function* () {
			const resolvedCwd = resolve(options.cwd);
			const changesetDir = join(resolvedCwd, ".changeset");

			// WorkspaceDiscovery caches listPackages per root for the layer
			// lifetime, and Effect memoizes the discovery layer by reference across
			// composition branches — so in a process that enumerated the workspace
			// BEFORE manifests were edited (an updater tool's natural flow), every
			// workspace read below — the ConfigInspector fallback, the worktree
			// snapshot, and the versionable gating — would be served the pre-edit
			// manifests and the diff would silently collapse to a no-op. A plan
			// must read the workspace as it is now: drop the cache first.
			//
			// ConfigInspector and ChangesetConfig carry their own per-root caches
			// with no self-expiry (#229) - a long-lived process such as the
			// savvy-mcp server holds one DepsRegen for its whole lifetime, so an
			// edit to .changeset/config.json made between two plan() calls (a
			// changed ignore list, privatePackages setting, or baseBranch) would
			// otherwise be invisible for the rest of the process.
			// inspector.refresh() also refreshes WorkspaceDiscovery, so this one
			// call covers both. Deliberately the WHOLESALE refresh, not the
			// per-root refreshIn: plan() reads through the LAYER-BOUND
			// `discovery.listPackages()` and worktree snapshot below, and the
			// kit's per-root refresh leaves the layer-bound memo untouched by
			// contract — a per-root refresh here would reintroduce the stale
			// enumeration this refresh exists to prevent.
			yield* inspector.refresh();
			yield* config.refresh();

			// The worktree snapshot below is assembled from THREE kit memos, and
			// the inspector refresh above drops only discovery's. WorkspaceCatalogs
			// memoizes catalogs, importer versions and the config-dependency hook
			// replays; LockfileReader memoizes the parsed lockfile that catalog
			// assembly reads first. Both live for the layer's lifetime, so in a
			// long-lived host (savvy-mcp) a branch switch plus `pnpm install`
			// left worktree() answering from the first call's tree while
			// configDependencies below are read fresh — the #674 guard then
			// failed HookReplayError, and a catalog or lockfile edit silently
			// diffed as unchanged (savvy-web/systems#715). Both refreshes only
			// invalidate; the next read re-assembles. The lockfile goes first
			// because catalog assembly reads through it.
			yield* worktreeMemos.lockfiles.refresh();
			yield* worktreeMemos.catalogs.refresh();

			// Resolve the "from" ref — explicit `from`, else merge-base with the
			// (possibly overridden) base branch. An explicit ref is pinned to its
			// SHA: `snapshots.at()` caches per ref string for the layer's lifetime,
			// so a branch name would otherwise be frozen at the commit it named on
			// the first call of a long-lived host (#715). The merge-base is
			// already a SHA.
			let fromRef = options.from
				? yield* gitResolveRef(resolvedCwd, options.from).pipe(Effect.provide(provideGit))
				: "";
			if (!fromRef) {
				let baseBranch = options.base;
				if (!baseBranch) {
					const inspected = yield* inspector
						.inspect(resolvedCwd)
						.pipe(
							Effect.catchTag("ConfigurationError", () =>
								Effect.succeed({ baseBranch: "main" } as { baseBranch: string }),
							),
						);
					baseBranch = inspected.baseBranch;
				}
				fromRef = yield* gitMergeBase(resolvedCwd, baseBranch).pipe(Effect.provide(provideGit));
			}

			// Snapshots: before = from ref, after = to ref (or working tree). Each
			// side carries its own catalogs and package versions, so rows leave the
			// diff already resolved. The kit's WorkspaceSnapshots resolves its root
			// from the layer it was built with (`{ cwd }` option) — single-root by
			// design, so `options.cwd` must sit inside that workspace.
			// `to`, like an explicit `from`, is pinned to its SHA first (#715).
			const toRef = options.to
				? yield* gitResolveRef(resolvedCwd, options.to).pipe(Effect.provide(provideGit))
				: undefined;
			const before = yield* snapshots.at(fromRef);
			const after = toRef ? yield* snapshots.at(toRef) : yield* snapshots.worktree();

			// Hook-replay guard (#674): the only committed evidence that a
			// hook-injected catalog moved between the refs is `configDependencies`
			// in each side's pnpm-workspace.yaml, so read that at each side and
			// insist the snapshot replayed it. Both reads are tolerant — no file,
			// no git, or a synthetic ref all mean "nothing declared".
			const workspaceYaml = "pnpm-workspace.yaml";
			const declaredBefore = yield* declaredConfigDependencies(
				yield* gitShowFileAtRef(resolvedCwd, fromRef, workspaceYaml).pipe(Effect.provide(provideGit)),
			);
			const declaredAfter = yield* declaredConfigDependencies(
				toRef
					? yield* gitShowFileAtRef(resolvedCwd, toRef, workspaceYaml).pipe(Effect.provide(provideGit))
					: yield* fs.readFileString(join(resolvedCwd, workspaceYaml)).pipe(Effect.option),
			);
			yield* assertHooksReplayed(options.from || fromRef, declaredBefore, before);
			yield* assertHooksReplayed(options.to ?? "worktree", declaredAfter, after);

			const rawDiffs = computeWorkspaceDependencyDiffs(before, after);
			const explicitTargets = new Set<string>([
				...(options.packages ?? []),
				...(options.package ? [options.package] : []),
			]);
			const excluded = new Set(options.exclude ?? []);

			// In-scope package set — "versionable minus ignored" — used both to
			// filter diffs (absent an explicit `--package`) and to bound
			// stale-changeset deletion. A package is versionable when it is
			// publishable OR covered by `privatePackages.version`; the changeset
			// ignore list wins over both. Do NOT swallow a genuine discovery
			// failure — a malformed workspace must surface as an error rather
			// than masquerade as "no packages publishable" (which would silently
			// produce an empty plan).
			const livePackages = yield* discovery.listPackages();
			const publishable = yield* listPublishablePackageNames(livePackages, resolvedCwd).pipe(
				Effect.provide(provideDetector),
			);
			const versionPrivate = yield* config.versionPrivate(resolvedCwd);

			const inScope = new Set<string>();
			for (const pkg of livePackages) {
				if (yield* config.isIgnored(pkg.name, resolvedCwd)) continue;
				if (publishable.has(pkg.name) || versionPrivate) inScope.add(pkg.name);
			}
			// Explicit targets (`--package` / `packages`) bypass the versionable half
			// but NOT ignore: an ignored target package produces an empty plan for
			// it. `exclude` wins over everything.
			const activeTargets = new Set<string>();
			for (const name of explicitTargets) {
				if (excluded.has(name)) continue;
				if (yield* config.isIgnored(name, resolvedCwd)) continue;
				activeTargets.add(name);
			}
			const inScopeFor = (name: string): boolean =>
				explicitTargets.size > 0 ? activeTargets.has(name) : inScope.has(name) && !excluded.has(name);

			// Restrict, then drop release-neutral rows (unless kept), then drop
			// diffs whose rows became empty. Specifier resolution already happened
			// per-side inside computeWorkspaceDependencyDiffs, so rows arrive
			// fully resolved. `runtime` and `packageManager` (#544) sit in the
			// same release-neutral bucket as `devDependency` — today the diff
			// generator only emits the four npm-field types, so their inclusion
			// here is defensive classification, not a behavior change.
			const keepDevDeps = options.includeDevDeps === true;
			const releaseNeutral = new Set<string>(["devDependency", "runtime", "packageManager"]);
			const scoped = rawDiffs.filter((d) => inScopeFor(d.package));

			const resolved: WorkspaceDependencyDiff[] = [];
			for (const diff of scoped) {
				const rows = keepDevDeps ? [...diff.rows] : diff.rows.filter((r) => !releaseNeutral.has(r.type));
				if (rows.length > 0) resolved.push({ ...diff, rows: sortDependencyRows(rows) });
			}

			const existingPure = yield* findPureDependencyChangesets(fs, changesetDir);
			const skippedMixed = yield* findMixedDependencyChangesets(fs, changesetDir);

			// Informational: prose-only changesets releasing an in-scope package.
			// The run never touches them, but the result must account for them so
			// an agent reading it does not double-create content or re-list
			// .changeset/ to confirm the package's full changeset picture (#279).
			const coexisting = (yield* findProseChangesets(fs, changesetDir))
				.map((p) => ({ file: p.file, packages: p.packages.filter(inScopeFor) }))
				.filter((p) => p.packages.length > 0);

			// A package is only "being rewritten this run" when it survives the
			// devDep-drop + empty-diff filters above and lands in `resolved` (the
			// list that feeds toWrite). A package whose only diff rows were
			// devDependency-only (dropped unless includeDevDeps) has ZERO resolved
			// rows and is never rewritten — its pre-existing pure dependency
			// changeset must therefore be left alone rather than deleted with
			// nothing to replace it (#258).
			const rewrittenPackages = new Set(resolved.map((d) => d.package));

			// A changeset already committed at `fromRef` (the merge base, reused
			// from the diff resolution above rather than re-running git) was
			// authored by an earlier, already-merged PR — a regen run on an
			// unrelated branch must never delete it, even for an in-scope package
			// that IS being rewritten this run (#258). Tolerant by construction:
			// when `fromRef` isn't a real, readable git ref (e.g. the synthetic
			// refs used by unit tests against a bare tmpdir), this resolves to an
			// empty set and the filter becomes a no-op.
			const atMergeBase = yield* gitListChangesetFilesAtRef(resolvedCwd, fromRef).pipe(Effect.provide(provideGit));
			const authoredOnBranch = (file: string): boolean => !atMergeBase.has(basename(file));

			// Write-target rule. A package's preferred target is its stable
			// depsChangesetFilename path. That path is WRITTEN when it is free:
			// absent on disk, or a pure-dependency changeset for THIS package that
			// was authored on this branch. It is MERGED INTO when it is a pending
			// pure-dependency changeset for THIS package committed at the merge
			// base (#932) — typically an earlier, merged-but-unreleased regen
			// whose rows run from the last release to the merge base. Overwriting
			// that file with this branch's merge-base → HEAD rows dropped its rows
			// from the published CHANGELOG (the #681 data loss), and writing beside
			// it left two files whose From columns disagree; composing the two
			// keeps one file whose From is what the last release depended on.
			// Anything else sitting at the stable path is skipped over to the first
			// free deterministic sibling (`<name>-deps-2.md`, `-3.md`, …), never
			// overwritten:
			//   - a merge-base file this run cannot merge into (not pure for this
			//     package at the merge base, or a table it cannot parse);
			//   - a prose or mixed changeset, or another package's pure-dependency
			//     changeset whose name sanitizes onto the same path;
			//   - a path already claimed earlier in this plan (two packages that
			//     sanitize onto one filename).
			// The candidate sequence is fixed for a given merge base, so a re-run
			// on the same branch lands on the same file and overwrites its own
			// earlier output in place — no churn. A merge always composes against
			// the file AS COMMITTED AT THE MERGE BASE, never the working copy, so
			// a re-run does not compose with its own earlier output (a row this
			// branch since moved back would otherwise survive).
			const pureByFile = new Map(existingPure.map((p) => [p.file, p.package] as const));
			const claimed = new Set<string>();
			const isFreeFor = (file: string, pkg: string): Effect.Effect<boolean> =>
				Effect.gen(function* () {
					if (claimed.has(file) || !authoredOnBranch(file)) return false;
					const owner = pureByFile.get(file);
					if (owner !== undefined) return owner === pkg;
					return !(yield* fileExists(file));
				});
			// The pending merge-base changeset at `file` this run merges into, or
			// none. The working copy must be absent (a regen on this branch
			// composed it away earlier, or it was deleted) or still a pure
			// changeset for `pkg`; a working copy turned prose or mixed is the
			// author's and stays untouched.
			const pendingAt = (file: string, pkg: string) =>
				Effect.gen(function* () {
					if (claimed.has(file) || authoredOnBranch(file)) return Option.none();
					const onDisk = yield* fs.readFileString(file).pipe(Effect.option);
					const working = Option.flatMap(onDisk, (text) => readPendingDependencyChangeset(text, pkg));
					if (Option.isSome(onDisk) && Option.isNone(working)) return Option.none();
					const committed = yield* gitShowFileAtRef(resolvedCwd, fromRef, `./.changeset/${basename(file)}`).pipe(
						Effect.provide(provideGit),
					);
					return Option.map(
						Option.flatMap(committed, (text) => readPendingDependencyChangeset(text, pkg)),
						(pending) => ({
							present: Option.isSome(onDisk),
							rows: pending.rows,
							bump: largestBump([pending.bump, Option.getOrUndefined(working)?.bump]),
						}),
					);
				});
			const toWrite: Array<{ file: string; package: string; diff: WorkspaceDependencyDiff; merge?: RegenMerge }> = [];
			const emptied: Array<{ file: string; package: string }> = [];
			for (const diff of resolved) {
				const stable = depsChangesetFilename(diff.package);
				const stem = stable.slice(0, -".md".length);
				let file = join(changesetDir, stable);
				const pending = yield* pendingAt(file, diff.package);
				if (Option.isSome(pending)) {
					const rows = composeDependencyRows(pending.value.rows, diff.rows);
					claimed.add(file);
					toWrite.push({ file, package: diff.package, diff, merge: { rows, bump: pending.value.bump } });
					// Composed to nothing: the pending file goes, the plan still
					// carries the branch diff (deps detect reads it).
					if (rows.length === 0 && pending.value.present) emptied.push({ file, package: diff.package });
					continue;
				}
				for (let n = 2; !(yield* isFreeFor(file, diff.package)); n++) {
					file = join(changesetDir, `${stem}-${n}.md`);
				}
				claimed.add(file);
				toWrite.push({ file, package: diff.package, diff });
			}
			// Every chosen target is by construction either absent, a
			// branch-authored pure changeset for the same package, or the pending
			// merge-base changeset this run merges into — overwritten IN PLACE by
			// execute()'s write pass — so it must never also appear in toDelete
			// (delete runs after write and would destroy the fresh content). The
			// one exception is a merge that composed to an empty table: execute()
			// writes nothing for it, and it is deleted here instead.
			const writeTargets = claimed;

			// With explicit targets, only delete pure changesets for those packages
			// (unless ignored); otherwise delete pure-dep changesets for every
			// in-scope package that is actually being rewritten this run AND whose
			// file was authored on this branch (not present at the merge base) AND
			// that is not this run's write target for the package. Excluded
			// packages, packages with no surviving diff rows, and merge-base files
			// keep their existing changesets untouched — except a merge-base file
			// this run merged into and composed to nothing.
			const toDelete = [
				...existingPure.filter(
					(p) =>
						inScopeFor(p.package) &&
						rewrittenPackages.has(p.package) &&
						authoredOnBranch(p.file) &&
						!writeTargets.has(p.file),
				),
				...emptied,
			];

			return { toDelete, toWrite, skippedMixed, coexisting };
		});

	const execute = <R = never>(
		plan: RegenPlan,
		options?: DepsRegenExecuteOptions<R>,
	): Effect.Effect<RegenResult, ChangesetIOError, R> =>
		Effect.gen(function* () {
			const onStep = options?.onStep ?? (() => Effect.void);
			const deleted: string[] = [];
			const written: string[] = [];
			// Write the fresh changesets first, then remove the stale ones. Each
			// `toWrite` entry targets a path plan() proved free — absent, a
			// branch-authored pure changeset for the same package, or the pending
			// merge-base changeset it merges into (#932) — and never a member of
			// `toDelete`, so a write here is an in-place overwrite of this run's
			// own output or a composed rewrite that keeps every pending row, never
			// a collision with a prose changeset or another package. An interrupted run therefore
			// still leaves either the old content (write not yet reached) or the
			// new content (write landed) at that path, never nothing — and every
			// stale changeset stays in place until its own delete succeeds. Writes
			// fail loudly; deletes are tolerant.
			for (const entry of plan.toWrite) {
				// A merge that composed to nothing writes nothing: its file is in
				// toDelete.
				if (entry.merge !== undefined && entry.merge.rows.length === 0) continue;
				yield* Effect.fromResult(renderChangesetContent(entry.diff, entry.merge)).pipe(
					Effect.flatMap((content) => fs.writeFileString(entry.file, content)),
					Effect.mapError((e) => new ChangesetIOError({ path: entry.file, operation: "write", reason: String(e) })),
				);
				written.push(entry.file);
				yield* onStep(RegenStep.Written({ file: entry.file }));
			}
			for (const entry of plan.toDelete) {
				// Tolerant: missing or undeletable stale changesets are skipped.
				const removed = yield* Effect.isSuccess(fs.remove(entry.file));
				if (removed) {
					deleted.push(entry.file);
					yield* onStep(RegenStep.Deleted({ file: entry.file }));
				}
			}
			return { deleted, written, skippedMixed: plan.skippedMixed, coexisting: plan.coexisting };
		});

	return { plan, execute };
}

// Shared sub-graph — single const so Layer memoization (by reference)
// constructs the config chain exactly once across the branches below.
const ConfigGraph = ChangesetConfig.layer.pipe(Layer.provide(ChangesetConfigReader.layer));

/**
 * Build the batteries-included {@link DepsRegen} layer over a
 * `@effected/workspaces` kit graph bound to `options.cwd`.
 *
 * @remarks
 * The kit's root-consuming services (`WorkspaceDiscovery`,
 * `WorkspaceSnapshots`, `WorkspaceRoot`) resolve their workspace root from
 * the layer they were built with — single-root by design. {@link DepsRegenDefault}
 * is this builder bound with no options (root from `process.cwd()`, read
 * lazily); pass an explicit `cwd` when planning against a different root
 * (fixtures, multi-repo hosts).
 *
 * The graph is `Workspaces.layerWithGitAndConfigDependenciesSubprocess` —
 * `layerWithGit`'s service set with config-dependency hook replay in catalog
 * assembly, so hook-injected catalogs resolve to ranges (#539). The subprocess
 * replay is chosen over the in-process one because silk's consumers (the
 * `savvy` CLI, the `savvy-mcp` server) are bundled, and a bundler compiles the
 * in-process replay's computed dynamic `import()` into a context module that
 * cannot resolve at runtime. The kit mints a fresh layer reference per call,
 * so the graph is bound ONCE per builder call and shared across every internal
 * branch — layer memoization by reference constructs each kit service exactly
 * once.
 *
 * @public
 */
export function makeDepsRegenDefault(
	options?: WorkspacesOptions,
): Layer.Layer<DepsRegen, never, FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner> {
	const kitGraph = Workspaces.layerWithGitAndConfigDependenciesSubprocess(options);
	return DepsRegen.layer.pipe(
		Layer.provide(ConfigInspector.layer.pipe(Layer.provide(Layer.mergeAll(ChangesetConfigReader.layer, kitGraph)))),
		Layer.provide(SilkPublishability.layerAdaptive.pipe(Layer.provide(Layer.mergeAll(ConfigGraph, kitGraph)))),
		Layer.provide(ConfigGraph),
		Layer.provide(kitGraph),
	);
}

/**
 * Batteries-included {@link DepsRegen} layer: silk's opinionated default
 * composition of the full dependency graph, root-bound to `process.cwd()`
 * (see {@link makeDepsRegenDefault} for an explicit root). Only the platform
 * services remain — note that `WorkspaceSnapshots` reads git history, so
 * this layer genuinely requires `ChildProcessSpawner` in addition to
 * `FileSystem`/`Path`: provide a git-capable platform layer
 * (`NodeServices.layer`), not a bare filesystem-only layer.
 *
 * Gating uses silk's adaptive publishability detector
 * (`SilkPublishability.layerAdaptive`), so the default semantics
 * are "versionable minus ignored" — identical to the savvy CLI and MCP
 * runtimes. Consumers who need to swap any dependency (test detectors,
 * alternate config sources) should keep composing {@link DepsRegen.layer}
 * directly; this layer is purely additive.
 *
 * @example
 * ```typescript
 * import { NodeServices } from "@effect/platform-node";
 * import { Layer } from "effect";
 * import { Changesets } from "@savvy-web/silk-effects";
 *
 * const depsRegen = Changesets.DepsRegenDefault.pipe(Layer.provide(NodeServices.layer));
 * ```
 *
 * @public
 */
export const DepsRegenDefault: Layer.Layer<
	DepsRegen,
	never,
	FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
> = makeDepsRegenDefault();

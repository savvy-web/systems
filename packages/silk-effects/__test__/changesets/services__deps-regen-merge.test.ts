/**
 * `DepsRegen` merging into a pending dependency changeset committed at the
 * merge base (savvy-web/systems#932), and the write-target skip cases that
 * must keep the never-overwrite `-2` behaviour.
 *
 * The filesystem is an `@effected/memfs` volume pinned by a handle, so the
 * files can be asserted after `execute()`. Git is the kit's `Git.layerTest`
 * double: `lsTree` answers which changesets the merge base tracks and `show`
 * answers their committed text, and every other git member dies if touched.
 */

import { describe, expect, it } from "@effect/vitest";
import { Git, LsTreeEntry } from "@effected/git";
import { MemoryFileSystem } from "@effected/memfs";
import {
	CatalogSet,
	LockfileReader,
	PackageStateSnapshot,
	PublishabilityDetector,
	WorkspaceCatalogs,
	WorkspaceDiscovery,
	WorkspaceSnapshots,
	WorkspaceStateSnapshot,
} from "@effected/workspaces";
import { Effect, Layer, Option } from "effect";
import { ConfigInspector } from "../../src/changesets/services/config-inspector.js";
import type { RegenPlan, RegenResult } from "../../src/changesets/services/deps-regen.js";
import { DepsRegen, readPendingDependencyChangeset } from "../../src/changesets/services/deps-regen.js";
import { ChangesetConfig } from "../../src/services/ChangesetConfig.js";

const ROOT = "/repo";
const CS = `${ROOT}/.changeset`;
const STABLE = `${CS}/scope-foo-deps.md`;
const SIBLING = `${CS}/scope-foo-deps-2.md`;
const DASH = "—";

const snapshot = (dependencies: Record<string, string>): WorkspaceStateSnapshot =>
	new WorkspaceStateSnapshot({
		packages: [
			new PackageStateSnapshot({ name: "@scope/foo", version: "1.0.0", relativePath: "packages/foo", dependencies }),
		],
		catalogs: CatalogSet.fromCatalogs({}),
	});

/** A pure dependency changeset for `@scope/foo` with these table rows. */
const pure = (rows: ReadonlyArray<string>, bump = "patch", pkg = "@scope/foo"): string =>
	[
		"---",
		`"${pkg}": ${bump}`,
		"---",
		"",
		"## Dependencies",
		"",
		"| Dependency | Type | Action | From | To |",
		"| --- | --- | --- | --- | --- |",
		...rows,
		"",
	].join("\n");

interface Harness {
	/** Branch diff: the `BEFORE` (merge base) and `AFTER` snapshots. */
	readonly before: Record<string, string>;
	readonly after: Record<string, string>;
	/** Working-copy `.changeset` files, by basename. */
	readonly files?: Record<string, string>;
	/** `.changeset` files committed at the merge base, by basename. */
	readonly mergeBase?: Record<string, string>;
}

/**
 * Plan and execute one regen run over a memfs volume, returning the plan, the
 * result and the volume to assert on after the run.
 */
const run = (h: Harness) =>
	Effect.gen(function* () {
		const mergeBase = h.mergeBase ?? {};
		const seed: Record<string, string> = { [`${CS}/config.json`]: "{}" };
		for (const [name, text] of Object.entries(h.files ?? {})) seed[`${CS}/${name}`] = text;
		const handle = yield* MemoryFileSystem.makeHandle(seed);

		const gitDouble = Git.layerTest({
			revParse: (_cwd, ref) => Effect.succeed(ref),
			lsTree: (_cwd, ref) =>
				Effect.succeed(
					ref === "BEFORE"
						? Object.keys(mergeBase).map((name) =>
								LsTreeEntry.make({ mode: "100644", type: "blob", oid: "0".repeat(40), path: `.changeset/${name}` }),
							)
						: [],
				),
			show: (_cwd, ref, path) => {
				const name = path.startsWith("./.changeset/") ? path.slice("./.changeset/".length) : undefined;
				return Effect.succeed(
					ref === "BEFORE" && name !== undefined && Object.hasOwn(mergeBase, name)
						? Option.some(mergeBase[name] as string)
						: Option.none(),
				);
			},
		});
		const deps = Layer.mergeAll(
			Layer.succeed(WorkspaceSnapshots, {
				at: (ref: string) => Effect.succeed(snapshot(ref === "BEFORE" ? h.before : h.after)),
				worktree: () => Effect.succeed(snapshot(h.after)),
			} as never),
			Layer.succeed(ConfigInspector, {
				inspect: () => Effect.succeed({ baseBranch: "main" }),
				classify: () => Effect.succeed([]),
				refresh: () => Effect.void,
			} as never),
			Layer.succeed(WorkspaceDiscovery, {
				listPackages: () => Effect.succeed([{ name: "@scope/foo", path: `${ROOT}/packages/foo`, version: "1.0.0" }]),
				refresh: () => Effect.void,
			} as never),
			Layer.succeed(PublishabilityDetector, { detect: () => Effect.succeed([{}]) } as never),
			Layer.succeed(ChangesetConfig, {
				versionPrivate: () => Effect.succeed(false),
				isIgnored: () => Effect.succeed(false),
				refresh: () => Effect.void,
			} as never),
			WorkspaceCatalogs.layerTest(),
			LockfileReader.layerTest(),
			gitDouble,
			handle.layer,
		);

		const { plan, result } = yield* Effect.gen(function* () {
			const svc = yield* DepsRegen;
			const plan: RegenPlan = yield* svc.plan({ cwd: ROOT, from: "BEFORE", to: "AFTER" });
			const result: RegenResult = yield* svc.execute(plan);
			return { plan, result };
		}).pipe(Effect.provide(DepsRegen.layer.pipe(Layer.provide(deps))));
		return { plan, result, volume: handle.volume };
	});

/** The `.changeset` markdown files left on the volume, by basename. */
const changesetNames = (paths: ReadonlyArray<string>): ReadonlyArray<string> =>
	paths
		.filter((p) => p.startsWith(`${CS}/`) && p.endsWith(".md"))
		.map((p) => p.slice(CS.length + 1))
		.sort();

describe("DepsRegen — merging into a pending merge-base dependency changeset (#932)", () => {
	const pending = pure([
		"| effect | dependency | updated | 3.17.0 | 3.18.0 |",
		"| left-pad | dependency | added | — | ^1.0.0 |",
	]);

	it.effect("composes into the stable file: pending From, branch To, untouched rows kept, no -2 sibling", () =>
		Effect.gen(function* () {
			const { plan, result, volume } = yield* run({
				before: { effect: "3.18.0", "left-pad": "^1.0.0" },
				after: { effect: "3.19.0", "left-pad": "^1.0.0", zod: "^3.0.0" },
				files: { "scope-foo-deps.md": pending },
				mergeBase: { "scope-foo-deps.md": pending },
			});

			expect(plan.toWrite.map((w) => w.file)).toEqual([STABLE]);
			expect(plan.toWrite[0]?.diff.rows.map((r) => [r.dependency, r.from, r.to])).toEqual([
				["effect", "3.18.0", "3.19.0"],
				["zod", DASH, "^3.0.0"],
			]);
			expect(plan.toWrite[0]?.merge).toEqual({
				rows: [
					{ dependency: "effect", type: "dependency", action: "updated", from: "3.17.0", to: "3.19.0" },
					{ dependency: "left-pad", type: "dependency", action: "added", from: DASH, to: "^1.0.0" },
					{ dependency: "zod", type: "dependency", action: "added", from: DASH, to: "^3.0.0" },
				],
				bump: "patch",
			});
			expect(plan.toDelete).toEqual([]);
			expect(result.written).toEqual([STABLE]);
			expect(changesetNames(volume.paths())).toEqual(["scope-foo-deps.md"]);
			const text = volume.text(STABLE) ?? "";
			expect(text).toContain("| effect | dependency | updated | 3.17.0 | 3.19.0 |");
			expect(text).toContain("| left-pad | dependency | added | — | ^1.0.0 |");
			expect(text).not.toContain("3.18.0");
		}),
	);

	it.effect("keeps the larger bump: a pending minor stays minor", () =>
		Effect.gen(function* () {
			const minor = pure(["| effect | dependency | updated | 3.17.0 | 3.18.0 |"], "minor");
			const { plan, volume } = yield* run({
				before: { effect: "3.18.0" },
				after: { effect: "3.19.0" },
				files: { "scope-foo-deps.md": minor },
				mergeBase: { "scope-foo-deps.md": minor },
			});
			expect(plan.toWrite[0]?.merge?.bump).toBe("minor");
			expect(volume.text(STABLE)).toContain('"@scope/foo": minor');
		}),
	);

	it.effect("composes against the merge-base text, not the working copy, so a re-run cannot keep a reverted row", () =>
		Effect.gen(function* () {
			// The working copy is an earlier run's composition that still carries
			// zod; the branch has since dropped zod again.
			const earlier = pure([
				"| effect | dependency | updated | 3.17.0 | 3.19.0 |",
				"| left-pad | dependency | added | — | ^1.0.0 |",
				"| zod | dependency | added | — | ^3.0.0 |",
			]);
			const { plan, volume } = yield* run({
				before: { effect: "3.18.0", "left-pad": "^1.0.0" },
				after: { effect: "3.19.0", "left-pad": "^1.0.0" },
				files: { "scope-foo-deps.md": earlier },
				mergeBase: { "scope-foo-deps.md": pending },
			});
			expect(plan.toWrite[0]?.merge?.rows.map((r) => r.dependency)).toEqual(["effect", "left-pad"]);
			expect(volume.text(STABLE)).not.toContain("zod");
		}),
	);

	it.effect("deletes the pending file when the composition comes out empty, and still plans the branch diff", () =>
		Effect.gen(function* () {
			const reverted = pure(["| effect | dependency | updated | 3.19.0 | 3.18.0 |"]);
			const { plan, result, volume } = yield* run({
				before: { effect: "3.18.0" },
				after: { effect: "3.19.0" },
				files: { "scope-foo-deps.md": reverted },
				mergeBase: { "scope-foo-deps.md": reverted },
			});

			expect(plan.toWrite.map((w) => [w.file, w.diff.rows.length, w.merge?.rows.length])).toEqual([[STABLE, 1, 0]]);
			expect(plan.toDelete).toEqual([{ file: STABLE, package: "@scope/foo" }]);
			expect(result.written).toEqual([]);
			expect(result.deleted).toEqual([STABLE]);
			expect(changesetNames(volume.paths())).toEqual([]);
		}),
	);

	it.effect("an emptied file already gone from the working copy is not re-deleted, and a later move recreates it", () =>
		Effect.gen(function* () {
			const reverted = pure(["| effect | dependency | updated | 3.19.0 | 3.18.0 |"]);
			const gone = yield* run({
				before: { effect: "3.18.0" },
				after: { effect: "3.19.0" },
				mergeBase: { "scope-foo-deps.md": reverted },
			});
			expect(gone.plan.toDelete).toEqual([]);
			expect(gone.result.written).toEqual([]);
			expect(changesetNames(gone.volume.paths())).toEqual([]);

			const later = yield* run({
				before: { effect: "3.18.0" },
				after: { effect: "3.19.0", zod: "^3.0.0" },
				mergeBase: { "scope-foo-deps.md": reverted },
			});
			expect(later.result.written).toEqual([STABLE]);
			expect(changesetNames(later.volume.paths())).toEqual(["scope-foo-deps.md"]);
			const text = later.volume.text(STABLE) ?? "";
			expect(text).toContain("| zod | dependency | added | — | ^3.0.0 |");
			expect(text).not.toContain("effect");
		}),
	);

	it.effect("a branch-authored -2 sibling beside the pending file is deleted: one file per package", () =>
		Effect.gen(function* () {
			const earlierSibling = pure(["| effect | dependency | updated | 3.18.0 | 3.19.0 |"]);
			const { plan, result, volume } = yield* run({
				before: { effect: "3.18.0" },
				after: { effect: "3.19.0" },
				files: { "scope-foo-deps.md": pending, "scope-foo-deps-2.md": earlierSibling },
				mergeBase: { "scope-foo-deps.md": pending },
			});
			expect(plan.toWrite.map((w) => w.file)).toEqual([STABLE]);
			expect(plan.toDelete).toEqual([{ file: SIBLING, package: "@scope/foo" }]);
			expect(result.deleted).toEqual([SIBLING]);
			expect(changesetNames(volume.paths())).toEqual(["scope-foo-deps.md"]);
			expect(volume.text(STABLE)).toContain("| effect | dependency | updated | 3.17.0 | 3.19.0 |");
		}),
	);
});

describe("DepsRegen — files the merge must not touch keep the -2 skip", () => {
	const branch = { before: { effect: "3.18.0" }, after: { effect: "3.19.0" } } as const;

	it.effect("a merge-base file turned prose on the branch stays byte-identical", () =>
		Effect.gen(function* () {
			const prose = ["---", '"@scope/foo": patch', "---", "", "## Bug Fixes", "", "- A note.", ""].join("\n");
			const { plan, volume } = yield* run({
				...branch,
				files: { "scope-foo-deps.md": prose },
				mergeBase: { "scope-foo-deps.md": pure(["| effect | dependency | updated | 3.17.0 | 3.18.0 |"]) },
			});
			expect(plan.toWrite.map((w) => [w.file, w.merge])).toEqual([[SIBLING, undefined]]);
			expect(plan.toDelete).toEqual([]);
			expect(volume.text(STABLE)).toBe(prose);
		}),
	);

	it.effect("a mixed merge-base file stays byte-identical and is reported as skipped", () =>
		Effect.gen(function* () {
			const mixed = `${pure(["| effect | dependency | updated | 3.17.0 | 3.18.0 |"])}\n## Features\n\n- More.\n`;
			const { plan, volume } = yield* run({
				...branch,
				files: { "scope-foo-deps.md": mixed },
				mergeBase: { "scope-foo-deps.md": mixed },
			});
			expect(plan.toWrite.map((w) => w.file)).toEqual([SIBLING]);
			expect(plan.skippedMixed).toEqual([STABLE]);
			expect(volume.text(STABLE)).toBe(mixed);
		}),
	);

	it.effect("another package's merge-base file at the stable path stays byte-identical", () =>
		Effect.gen(function* () {
			const foreign = pure(["| effect | dependency | updated | 3.17.0 | 3.18.0 |"], "patch", "@scope-foo/other");
			const { plan, volume } = yield* run({
				...branch,
				files: { "scope-foo-deps.md": foreign },
				mergeBase: { "scope-foo-deps.md": foreign },
			});
			expect(plan.toWrite.map((w) => w.file)).toEqual([SIBLING]);
			expect(plan.toDelete).toEqual([]);
			expect(volume.text(STABLE)).toBe(foreign);
		}),
	);

	it.effect("a pending file whose table the strict grammar refuses is never overwritten", () =>
		Effect.gen(function* () {
			const raw = pure(["| effect | dependency | updated | >=3.17.0 | 3.18.0 |"]);
			const { plan, volume } = yield* run({
				...branch,
				files: { "scope-foo-deps.md": raw },
				mergeBase: { "scope-foo-deps.md": raw },
			});
			expect(plan.toWrite.map((w) => w.file)).toEqual([SIBLING]);
			expect(volume.text(STABLE)).toBe(raw);
		}),
	);

	it.effect("a branch-authored pure file at the stable path is still overwritten with the branch diff alone", () =>
		Effect.gen(function* () {
			const own = pure(["| effect | dependency | updated | 3.10.0 | 3.11.0 |"]);
			const { plan, volume } = yield* run({ ...branch, files: { "scope-foo-deps.md": own } });
			expect(plan.toWrite.map((w) => [w.file, w.merge])).toEqual([[STABLE, undefined]]);
			expect(volume.text(STABLE)).toContain("| effect | dependency | updated | 3.18.0 | 3.19.0 |");
		}),
	);
});

describe("readPendingDependencyChangeset", () => {
	it("reads the bump and rows of a pure changeset for the package", () => {
		const read = readPendingDependencyChangeset(
			pure(["| effect | dependency | updated | 3.17.0 | 3.18.0 |"], "minor"),
			"@scope/foo",
		);
		expect(Option.getOrUndefined(read)).toEqual({
			bump: "minor",
			rows: [{ dependency: "effect", type: "dependency", action: "updated", from: "3.17.0", to: "3.18.0" }],
		});
	});

	it("is none for another package, a placeholder table, or a duplicated key", () => {
		const row = "| effect | dependency | updated | 3.17.0 | 3.18.0 |";
		expect(Option.isNone(readPendingDependencyChangeset(pure([row]), "@scope/bar"))).toBe(true);
		expect(
			Option.isNone(
				readPendingDependencyChangeset(
					["---", '"@scope/foo": patch', "---", "", "## Dependencies", "", "(table)", ""].join("\n"),
					"@scope/foo",
				),
			),
		).toBe(true);
		expect(Option.isNone(readPendingDependencyChangeset(pure([row, row]), "@scope/foo"))).toBe(true);
	});
});

/**
 * Tests for {@link DepsRegenDefault} — the batteries-included default
 * composition of {@link DepsRegen.layer}.
 *
 * Kept in its own file (rather than folded into
 * `services__deps-regen.test.ts`) because it exercises a real git fixture
 * end-to-end through the whole default graph (real `PointInTimeWorkspace`,
 * `WorkspaceDiscovery`, `ConfigInspector`, `ChangesetConfig`, and the
 * adaptive `PublishabilityDetector`) rather than the mock-layer unit style
 * used by the rest of that file — a distinct enough test shape to warrant
 * its own home.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeServices } from "@effect/platform-node";
import { afterEach, describe, expect, it } from "@effect/vitest";
import { GitFixture } from "@effected/git/testing";
import { WorkspaceDiscovery, Workspaces } from "@effected/workspaces";
import { Effect, Layer } from "effect";
import { ConfigInspector } from "../../src/changesets/services/config-inspector.js";
import {
	DepsRegen,
	DepsRegenDefault,
	depsChangesetFilename,
	makeDepsRegenDefault,
} from "../../src/changesets/services/deps-regen.js";
import { ChangesetConfig } from "../../src/services/ChangesetConfig.js";
import { ChangesetConfigReader } from "../../src/services/ChangesetConfigReader.js";
import { SilkPublishability } from "../../src/services/SilkPublishability.js";

function git(cwd: string, ...args: string[]): string {
	return execFileSync("git", args, {
		cwd,
		encoding: "utf8",
		env: { ...process.env, ...GitFixture.env },
	});
}

// The kit graph inside DepsRegenDefault is root-bound (single-root by design;
// process.cwd() for the zero-arg binding), so every fixture test builds its
// own layer via makeDepsRegenDefault({ cwd: fixtureDir }).
const liveFor = (cwd: string) => makeDepsRegenDefault({ cwd }).pipe(Layer.provide(NodeServices.layer));

describe("DepsRegenDefault", () => {
	it.effect("resolves with only NodeServices.layer", () =>
		Effect.gen(function* () {
			const svc = yield* DepsRegen.pipe(Effect.provide(DepsRegenDefault.pipe(Layer.provide(NodeServices.layer))));
			expect(typeof svc.plan).toBe("function");
			expect(typeof svc.execute).toBe("function");
		}),
	);
});

describe("DepsRegenDefault — silk gating end-to-end (#209 semantics through the default graph)", () => {
	const dirs: string[] = [];

	afterEach(() => {
		while (dirs.length > 0) {
			const d = dirs.pop();
			if (d) rmSync(d, { recursive: true, force: true });
		}
	});

	/**
	 * Real pnpm-workspace git fixture with two private, non-publishable
	 * packages — `@fix/priv-versioned` and `@fix/priv-ignored` — a
	 * `.changeset/config.json` with `privatePackages.version: true` and
	 * `ignore: ["@fix/priv-ignored"]`, a base commit, and a working-tree-only
	 * dependency bump in both packages' `package.json`.
	 */
	function makeFixture(): string {
		const dir = mkdtempSync(join(tmpdir(), "depsregen-default-"));

		writeFileSync(
			join(dir, "package.json"),
			`${JSON.stringify({ name: "fixture-root", version: "0.0.0", private: true }, null, 2)}\n`,
		);
		writeFileSync(join(dir, "pnpm-workspace.yaml"), 'packages:\n  - "packages/*"\n');
		writeFileSync(join(dir, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");

		for (const name of ["priv-versioned", "priv-ignored"]) {
			const pkgDir = join(dir, "packages", name);
			mkdirSync(pkgDir, { recursive: true });
			writeFileSync(
				join(pkgDir, "package.json"),
				`${JSON.stringify(
					{
						name: `@fix/${name}`,
						version: "1.0.0",
						private: true,
						dependencies: { "left-pad": "^1.0.0" },
					},
					null,
					2,
				)}\n`,
			);
		}

		mkdirSync(join(dir, ".changeset"), { recursive: true });
		writeFileSync(
			join(dir, ".changeset", "config.json"),
			`${JSON.stringify(
				{
					$schema: "https://unpkg.com/@changesets/config@3.1.1/schema.json",
					changelog: ["@savvy-web/changesets/changelog", {}],
					commit: false,
					access: "restricted",
					baseBranch: "main",
					updateInternalDependencies: "patch",
					ignore: ["@fix/priv-ignored"],
					privatePackages: { version: true, tag: false },
				},
				null,
				2,
			)}\n`,
		);
		git(dir, "init", "--quiet", "-b", "main");
		git(dir, "add", "-A");
		git(dir, "commit", "--quiet", "-m", "base commit");

		// Working-tree-only from here down — this branch's own uncommitted
		// local regen output, never merged. The dependency bump makes both
		// packages' diffs non-empty; the pre-existing pure-dependency
		// changesets (added AFTER the base commit, so they are NOT present at
		// the merge base — #258) let the toDelete assertions distinguish
		// "deleted (in scope)" from "left alone (ignored)".
		for (const name of ["priv-versioned", "priv-ignored"]) {
			const pkgJsonPath = join(dir, "packages", name, "package.json");
			const raw = JSON.parse(readFileSync(pkgJsonPath, "utf8")) as { dependencies: Record<string, string> };
			raw.dependencies["left-pad"] = "^1.1.0";
			writeFileSync(pkgJsonPath, `${JSON.stringify(raw, null, 2)}\n`);
		}
		writeFileSync(
			join(dir, ".changeset", "stale-priv-versioned.md"),
			["---", '"@fix/priv-versioned": patch', "---", "", "## Dependencies", "", "(old table)", ""].join("\n"),
		);
		writeFileSync(
			join(dir, ".changeset", "stale-priv-ignored.md"),
			["---", '"@fix/priv-ignored": patch', "---", "", "## Dependencies", "", "(old table)", ""].join("\n"),
		);

		return dir;
	}

	it.effect(
		"versions the non-ignored private package and leaves the ignored one alone, through the default graph",
		() =>
			Effect.gen(function* () {
				const dir = makeFixture();
				dirs.push(dir);

				const plan = yield* Effect.gen(function* () {
					const svc = yield* DepsRegen;
					return yield* svc.plan({ cwd: dir });
				}).pipe(Effect.provide(liveFor(dir)));

				expect(plan.toWrite.map((w) => w.package)).toEqual(["@fix/priv-versioned"]);
				expect(plan.toDelete.map((d) => d.package)).toEqual(["@fix/priv-versioned"]);
				expect(plan.toDelete.map((d) => d.file)).toEqual([join(dir, ".changeset", "stale-priv-versioned.md")]);
			}),
	);
});

describe("DepsRegenDefault — genuinely publishable package (regression: publishable set must not be silently empty)", () => {
	const dirs: string[] = [];

	afterEach(() => {
		while (dirs.length > 0) {
			const d = dirs.pop();
			if (d) rmSync(d, { recursive: true, force: true });
		}
	});

	/**
	 * Real pnpm-workspace git fixture with ONE publishable package —
	 * `@fix/pub` (`publishConfig.access: "public"`, NOT private) — and NO
	 * `privatePackages.version` / `ignore` gating in play. This isolates the
	 * `publishable` half of the "versionable minus ignored" gate: if
	 * `listPublishablePackageNames` is ever passed the wrong `root` again
	 * (e.g. a package's own directory instead of the project root), the
	 * adaptive detector's `.changeset/config.json` lookup silently misses,
	 * `mode` resolves to `"none"`, and this package would wrongly disappear
	 * from the plan even though it is the primary use case `DepsRegenDefault`
	 * exists for.
	 */
	function makePublishableFixture(): string {
		const dir = mkdtempSync(join(tmpdir(), "depsregen-default-pub-"));

		writeFileSync(
			join(dir, "package.json"),
			`${JSON.stringify({ name: "fixture-root", version: "0.0.0", private: true }, null, 2)}\n`,
		);
		writeFileSync(join(dir, "pnpm-workspace.yaml"), 'packages:\n  - "packages/*"\n');
		writeFileSync(join(dir, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");

		const pkgDir = join(dir, "packages", "pub");
		mkdirSync(pkgDir, { recursive: true });
		writeFileSync(
			join(pkgDir, "package.json"),
			`${JSON.stringify(
				{
					name: "@fix/pub",
					version: "1.0.0",
					publishConfig: { access: "public" },
					dependencies: { "left-pad": "^1.0.0" },
				},
				null,
				2,
			)}\n`,
		);

		mkdirSync(join(dir, ".changeset"), { recursive: true });
		writeFileSync(
			join(dir, ".changeset", "config.json"),
			`${JSON.stringify(
				{
					$schema: "https://unpkg.com/@changesets/config@3.1.1/schema.json",
					changelog: ["@savvy-web/changesets/changelog", {}],
					commit: false,
					access: "restricted",
					baseBranch: "main",
					updateInternalDependencies: "patch",
					ignore: [],
				},
				null,
				2,
			)}\n`,
		);
		git(dir, "init", "--quiet", "-b", "main");
		git(dir, "add", "-A");
		git(dir, "commit", "--quiet", "-m", "base commit");

		// Working-tree-only from here down (see makeFixture() above for why the
		// stale changeset must NOT be part of the base commit — #258).
		const pkgJsonPath = join(pkgDir, "package.json");
		const raw = JSON.parse(readFileSync(pkgJsonPath, "utf8")) as { dependencies: Record<string, string> };
		raw.dependencies["left-pad"] = "^1.1.0";
		writeFileSync(pkgJsonPath, `${JSON.stringify(raw, null, 2)}\n`);
		writeFileSync(
			join(dir, ".changeset", "stale-pub.md"),
			["---", '"@fix/pub": patch', "---", "", "## Dependencies", "", "(old table)", ""].join("\n"),
		);

		return dir;
	}

	it.effect("plans a fresh changeset AND deletes the stale one for a publishConfig.access:public package", () =>
		Effect.gen(function* () {
			const dir = makePublishableFixture();
			dirs.push(dir);

			const plan = yield* Effect.gen(function* () {
				const svc = yield* DepsRegen;
				return yield* svc.plan({ cwd: dir });
			}).pipe(Effect.provide(liveFor(dir)));

			expect(plan.toWrite.map((w) => w.package)).toEqual(["@fix/pub"]);
			expect(plan.toDelete.map((d) => d.package)).toEqual(["@fix/pub"]);
			expect(plan.toDelete.map((d) => d.file)).toEqual([join(dir, ".changeset", "stale-pub.md")]);
		}),
	);
});

describe("DepsRegenDefault — worktree freshness (regression: stale WorkspaceDiscovery cache)", () => {
	const dirs: string[] = [];

	afterEach(() => {
		while (dirs.length > 0) {
			const d = dirs.pop();
			if (d) rmSync(d, { recursive: true, force: true });
		}
	});

	/**
	 * Real pnpm-workspace git fixture with one versionable package and a
	 * committed base state. Unlike the other fixtures, the dependency bump is
	 * NOT applied here — the test applies it AFTER first enumerating the
	 * workspace, mirroring silk-update-action's main phase (RegularDeps lists
	 * packages, then edits manifests, then DepsRegen plans). workspaces-effect
	 * caches listPackages per root for the layer lifetime and Effect memoizes
	 * `WorkspaceDiscoveryLive` by reference across composition branches, so
	 * without an explicit refresh the plan's worktree side is served from the
	 * pre-edit cache and the diff collapses to a no-op.
	 */
	function makeUnbumpedFixture(): string {
		const dir = mkdtempSync(join(tmpdir(), "depsregen-default-fresh-"));

		writeFileSync(
			join(dir, "package.json"),
			`${JSON.stringify({ name: "fixture-root", version: "0.0.0", private: true }, null, 2)}\n`,
		);
		writeFileSync(join(dir, "pnpm-workspace.yaml"), 'packages:\n  - "packages/*"\n');
		writeFileSync(join(dir, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");

		const pkgDir = join(dir, "packages", "fresh");
		mkdirSync(pkgDir, { recursive: true });
		writeFileSync(
			join(pkgDir, "package.json"),
			`${JSON.stringify(
				{
					name: "@fix/fresh",
					version: "1.0.0",
					private: true,
					dependencies: { "left-pad": "^1.0.0" },
				},
				null,
				2,
			)}\n`,
		);

		mkdirSync(join(dir, ".changeset"), { recursive: true });
		writeFileSync(
			join(dir, ".changeset", "config.json"),
			`${JSON.stringify(
				{
					$schema: "https://unpkg.com/@changesets/config@3.1.1/schema.json",
					changelog: ["@savvy-web/changesets/changelog", {}],
					commit: false,
					access: "restricted",
					baseBranch: "main",
					updateInternalDependencies: "patch",
					ignore: [],
					privatePackages: { version: true, tag: false },
				},
				null,
				2,
			)}\n`,
		);

		git(dir, "init", "--quiet", "-b", "main");
		git(dir, "add", "-A");
		git(dir, "commit", "--quiet", "-m", "base commit");

		return dir;
	}

	it.effect("sees manifest edits made after the workspace was already enumerated in the same process", () =>
		Effect.gen(function* () {
			const dir = makeUnbumpedFixture();
			dirs.push(dir);

			// Mirror makeDepsRegenDefault's composition around ONE explicitly-shared
			// kit graph const, merged back out so the test can prime the very same
			// memoized WorkspaceDiscovery instance the DepsRegen graph reads —
			// exercising plan()'s up-front refresh against a genuinely stale cache.
			const kit = Workspaces.layerWithGit({ cwd: dir });
			const configGraph = ChangesetConfig.layer.pipe(Layer.provide(ChangesetConfigReader.layer));
			const freshLive = Layer.mergeAll(
				DepsRegen.layer.pipe(
					Layer.provide(ConfigInspector.layer.pipe(Layer.provide(Layer.mergeAll(ChangesetConfigReader.layer, kit)))),
					Layer.provide(SilkPublishability.layerAdaptive.pipe(Layer.provide(Layer.mergeAll(configGraph, kit)))),
					Layer.provide(configGraph),
					Layer.provide(kit),
				),
				kit,
			).pipe(Layer.provide(NodeServices.layer));

			const plan = yield* Effect.gen(function* () {
				// Prime the (memoized, shared) discovery cache before the edit.
				const discovery = yield* WorkspaceDiscovery;
				yield* discovery.listPackages();

				// Now edit the manifest on disk, as an updater tool would.
				const pkgJsonPath = join(dir, "packages", "fresh", "package.json");
				const raw = JSON.parse(readFileSync(pkgJsonPath, "utf8")) as { dependencies: Record<string, string> };
				raw.dependencies["left-pad"] = "^1.1.0";
				writeFileSync(pkgJsonPath, `${JSON.stringify(raw, null, 2)}\n`);

				const svc = yield* DepsRegen;
				return yield* svc.plan({ cwd: dir });
			}).pipe(Effect.provide(freshLive));

			expect(plan.toWrite.map((w) => w.package)).toEqual(["@fix/fresh"]);
		}),
	);
});

describe("DepsRegenDefault — merge-base authorship filter (regression: #258)", () => {
	const dirs: string[] = [];

	afterEach(() => {
		while (dirs.length > 0) {
			const d = dirs.pop();
			if (d) rmSync(d, { recursive: true, force: true });
		}
	});

	/**
	 * Real pnpm-workspace git fixture with one versionable package
	 * (`@fix/mb`) and a pure dependency changeset COMMITTED at the base
	 * commit (`at-merge-base.md`) — standing in for a changeset authored by
	 * an earlier, already-merged PR. On top of that base commit, this test
	 * leaves TWO things uncommitted (working-tree-only, standing in for this
	 * branch's own not-yet-merged work): a real dependency bump in
	 * `@fix/mb/package.json`, and a second pure dependency changeset
	 * (`branch-authored.md`) — the kind of stale local regen artifact a
	 * developer would want cleaned up by a fresh `deps regen` run. Because
	 * there is only ever one branch in this fixture, `git merge-base main
	 * HEAD` resolves to the base commit itself, which is exactly the ref
	 * that must protect `at-merge-base.md`.
	 */
	function makeMergeBaseFixture(): string {
		const dir = mkdtempSync(join(tmpdir(), "depsregen-mergebase-"));

		writeFileSync(
			join(dir, "package.json"),
			`${JSON.stringify({ name: "fixture-root", version: "0.0.0", private: true }, null, 2)}\n`,
		);
		writeFileSync(join(dir, "pnpm-workspace.yaml"), 'packages:\n  - "packages/*"\n');
		writeFileSync(join(dir, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");

		const pkgDir = join(dir, "packages", "mb");
		mkdirSync(pkgDir, { recursive: true });
		writeFileSync(
			join(pkgDir, "package.json"),
			`${JSON.stringify(
				{
					name: "@fix/mb",
					version: "1.0.0",
					private: true,
					dependencies: { "left-pad": "^1.0.0" },
				},
				null,
				2,
			)}\n`,
		);

		mkdirSync(join(dir, ".changeset"), { recursive: true });
		writeFileSync(
			join(dir, ".changeset", "config.json"),
			`${JSON.stringify(
				{
					$schema: "https://unpkg.com/@changesets/config@3.1.1/schema.json",
					changelog: ["@savvy-web/changesets/changelog", {}],
					commit: false,
					access: "restricted",
					baseBranch: "main",
					updateInternalDependencies: "patch",
					ignore: [],
					privatePackages: { version: true, tag: false },
				},
				null,
				2,
			)}\n`,
		);
		// Committed at the base commit — must survive any regen run on top of it.
		writeFileSync(
			join(dir, ".changeset", "at-merge-base.md"),
			["---", '"@fix/mb": patch', "---", "", "## Dependencies", "", "(already-merged table)", ""].join("\n"),
		);

		git(dir, "init", "--quiet", "-b", "main");
		git(dir, "add", "-A");
		git(dir, "commit", "--quiet", "-m", "base commit");

		// Working-tree-only from here down — this branch's own uncommitted work.
		const pkgJsonPath = join(pkgDir, "package.json");
		const raw = JSON.parse(readFileSync(pkgJsonPath, "utf8")) as { dependencies: Record<string, string> };
		raw.dependencies["left-pad"] = "^1.1.0";
		writeFileSync(pkgJsonPath, `${JSON.stringify(raw, null, 2)}\n`);

		writeFileSync(
			join(dir, ".changeset", "branch-authored.md"),
			["---", '"@fix/mb": patch', "---", "", "## Dependencies", "", "(stale local table)", ""].join("\n"),
		);

		return dir;
	}

	it.effect(
		"keeps the changeset already committed at the merge base, and only deletes the branch-authored stale one",
		() =>
			Effect.gen(function* () {
				const dir = makeMergeBaseFixture();
				dirs.push(dir);

				const atMergeBasePath = join(dir, ".changeset", "at-merge-base.md");
				const branchAuthoredPath = join(dir, ".changeset", "branch-authored.md");

				const { plan, result } = yield* Effect.gen(function* () {
					const svc = yield* DepsRegen;
					const plan = yield* svc.plan({ cwd: dir });
					const result = yield* svc.execute(plan);
					return { plan, result };
				}).pipe(Effect.provide(liveFor(dir)));

				expect(plan.toWrite.map((w) => w.package)).toEqual(["@fix/mb"]);
				expect(plan.toDelete.map((d) => d.file)).toEqual([branchAuthoredPath]);
				expect(plan.toDelete.map((d) => d.file)).not.toContain(atMergeBasePath);

				expect(result.deleted).toEqual([branchAuthoredPath]);
				expect(existsSync(atMergeBasePath)).toBe(true);
				expect(existsSync(branchAuthoredPath)).toBe(false);
				expect(result.written).toHaveLength(1);
			}),
	);
});

describe("DepsRegenDefault — ChangesetConfig freshness (regression: #229 long-lived process staleness)", () => {
	const dirs: string[] = [];

	afterEach(() => {
		while (dirs.length > 0) {
			const d = dirs.pop();
			if (d) rmSync(d, { recursive: true, force: true });
		}
	});

	/**
	 * Real pnpm-workspace git fixture with one private, versionable package
	 * and NOT yet ignored — a base commit, and a working-tree-only dependency
	 * bump. The ignore list starts empty so the first `plan()` call schedules
	 * the package, which also primes `ChangesetConfig`'s per-root cache
	 * (`isIgnored`/`versionPrivate`) through the shared `DepsRegenDefault`
	 * graph — the same graph a long-lived MCP server process holds for its
	 * whole lifetime.
	 */
	function makeIgnoreFixture(): string {
		const dir = mkdtempSync(join(tmpdir(), "depsregen-default-ignore-"));

		writeFileSync(
			join(dir, "package.json"),
			`${JSON.stringify({ name: "fixture-root", version: "0.0.0", private: true }, null, 2)}\n`,
		);
		writeFileSync(join(dir, "pnpm-workspace.yaml"), 'packages:\n  - "packages/*"\n');
		writeFileSync(join(dir, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");

		const pkgDir = join(dir, "packages", "stale-ignore");
		mkdirSync(pkgDir, { recursive: true });
		writeFileSync(
			join(pkgDir, "package.json"),
			`${JSON.stringify(
				{
					name: "@fix/stale-ignore",
					version: "1.0.0",
					private: true,
					dependencies: { "left-pad": "^1.0.0" },
				},
				null,
				2,
			)}\n`,
		);

		mkdirSync(join(dir, ".changeset"), { recursive: true });
		writeFileSync(
			join(dir, ".changeset", "config.json"),
			`${JSON.stringify(
				{
					$schema: "https://unpkg.com/@changesets/config@3.1.1/schema.json",
					changelog: ["@savvy-web/changesets/changelog", {}],
					commit: false,
					access: "restricted",
					baseBranch: "main",
					updateInternalDependencies: "patch",
					ignore: [],
					privatePackages: { version: true, tag: false },
				},
				null,
				2,
			)}\n`,
		);
		git(dir, "init", "--quiet", "-b", "main");
		git(dir, "add", "-A");
		git(dir, "commit", "--quiet", "-m", "base commit");

		// Working-tree-only dependency bump so the diff is non-empty for both
		// plan() calls below.
		const pkgJsonPath = join(pkgDir, "package.json");
		const raw = JSON.parse(readFileSync(pkgJsonPath, "utf8")) as { dependencies: Record<string, string> };
		raw.dependencies["left-pad"] = "^1.1.0";
		writeFileSync(pkgJsonPath, `${JSON.stringify(raw, null, 2)}\n`);

		return dir;
	}

	it.effect("a second plan() in the same runtime sees an ignore-list edit made after the first plan() call", () =>
		Effect.gen(function* () {
			const dir = makeIgnoreFixture();
			dirs.push(dir);
			const configPath = join(dir, ".changeset", "config.json");

			const { firstPlan, secondPlan } = yield* Effect.gen(function* () {
				const svc = yield* DepsRegen;
				const firstPlan = yield* svc.plan({ cwd: dir });

				const raw = JSON.parse(readFileSync(configPath, "utf8")) as Record<string, unknown>;
				raw.ignore = ["@fix/stale-ignore"];
				writeFileSync(configPath, `${JSON.stringify(raw, null, 2)}\n`);

				const secondPlan = yield* svc.plan({ cwd: dir });
				return { firstPlan, secondPlan };
			}).pipe(Effect.provide(liveFor(dir)));

			expect(firstPlan.toWrite.map((w) => w.package)).toEqual(["@fix/stale-ignore"]);
			expect(secondPlan.toWrite.map((w) => w.package)).toEqual([]);
			expect(secondPlan.toDelete.map((d) => d.package)).toEqual([]);
		}),
	);
});

describe("DepsRegenDefault — a stable-named changeset at the merge base is merged into, not duplicated (#932)", () => {
	const dirs: string[] = [];

	afterEach(() => {
		while (dirs.length > 0) {
			const d = dirs.pop();
			if (d) rmSync(d, { recursive: true, force: true });
		}
	});

	/**
	 * Branch A's regen output already merged and awaiting release: the
	 * stable-named pure-deps changeset for `@fix/lib` is COMMITTED at the
	 * merge base with a marker row. Branch B (this worktree) then moves the
	 * same package's deps. B's diff runs merge-base→worktree, so A's row is
	 * never in B's resolved set — overwriting A's file with B's rows would drop
	 * it from the published CHANGELOG (the reviewer-reproduced regression on
	 * #681), and writing B's rows to a -2 sibling took their From at the merge
	 * base (#932). The run composes instead: A's From, B's To, one file.
	 */
	function makeMergeBaseFixture(): { dir: string; stablePath: string; marker: string } {
		const dir = mkdtempSync(join(tmpdir(), "depsregen-mergebase-"));
		writeFileSync(
			join(dir, "package.json"),
			`${JSON.stringify({ name: "fixture-root", version: "0.0.0", private: true }, null, 2)}\n`,
		);
		writeFileSync(join(dir, "pnpm-workspace.yaml"), 'packages:\n  - "packages/*"\n');
		writeFileSync(join(dir, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");
		const pkgDir = join(dir, "packages", "lib");
		mkdirSync(pkgDir, { recursive: true });
		writeFileSync(
			join(pkgDir, "package.json"),
			`${JSON.stringify({ name: "@fix/lib", version: "1.0.0", dependencies: { "left-pad": "^1.1.0" } }, null, 2)}\n`,
		);
		mkdirSync(join(dir, ".changeset"), { recursive: true });
		writeFileSync(
			join(dir, ".changeset", "config.json"),
			`${JSON.stringify(
				{
					$schema: "https://unpkg.com/@changesets/config@3.1.1/schema.json",
					changelog: ["@savvy-web/changesets/changelog", {}],
					commit: false,
					access: "public",
					baseBranch: "main",
					updateInternalDependencies: "patch",
					ignore: [],
				},
				null,
				2,
			)}\n`,
		);
		const stablePath = join(dir, ".changeset", depsChangesetFilename("@fix/lib"));
		const marker = "| left-pad | dependency | updated | 1.0.0 | 1.1.0 |";
		writeFileSync(
			stablePath,
			[
				"---",
				'"@fix/lib": patch',
				"---",
				"",
				"## Dependencies",
				"",
				"| Dependency | Type | Action | From | To |",
				"| --- | --- | --- | --- | --- |",
				marker,
				"",
			].join("\n"),
		);
		git(dir, "init", "--quiet", "-b", "main");
		git(dir, "add", "-A");
		git(dir, "commit", "--quiet", "-m", "base commit (branch A merged, unreleased)");

		// Branch B: working-tree-only bump of the same package.
		const raw = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8")) as {
			dependencies: Record<string, string>;
		};
		raw.dependencies["left-pad"] = "^1.2.0";
		writeFileSync(join(pkgDir, "package.json"), `${JSON.stringify(raw, null, 2)}\n`);
		return { dir, stablePath, marker };
	}

	it.effect("composes branch B's rows into the merge-base file: A's From, B's To, no -2 sibling", () =>
		Effect.gen(function* () {
			const { dir, stablePath } = makeMergeBaseFixture();
			dirs.push(dir);
			const sibling = join(dir, ".changeset", "fix-lib-deps-2.md");

			const { plan, result } = yield* Effect.gen(function* () {
				const svc = yield* DepsRegen;
				const plan = yield* svc.plan({ cwd: dir });
				const result = yield* svc.execute(plan);
				return { plan, result };
			}).pipe(Effect.provide(liveFor(dir)));

			expect(plan.toWrite.map((w) => w.file)).toEqual([stablePath]);
			// The branch's own diff is still the merge-base one (deps detect reads it).
			expect(plan.toWrite[0]?.diff.rows).toEqual([
				{ dependency: "left-pad", type: "dependency", action: "updated", from: "^1.1.0", to: "^1.2.0" },
			]);
			expect(plan.toWrite[0]?.merge).toEqual({
				rows: [{ dependency: "left-pad", type: "dependency", action: "updated", from: "1.0.0", to: "^1.2.0" }],
				bump: "patch",
			});
			expect(plan.toDelete).toEqual([]);
			expect(result.written).toEqual([stablePath]);
			expect(existsSync(sibling)).toBe(false);
			const written = readFileSync(stablePath, "utf8");
			expect(written).toContain("| left-pad | dependency | updated | 1.0.0 | ^1.2.0 |");
			expect(written).not.toContain("^1.1.0");

			// Idempotent on re-run: the composition reads the file AS COMMITTED at
			// the merge base, not the composed working copy, so it lands the same.
			const second = yield* Effect.gen(function* () {
				const svc = yield* DepsRegen;
				const plan = yield* svc.plan({ cwd: dir });
				yield* svc.execute(plan);
				return plan;
			}).pipe(Effect.provide(liveFor(dir)));
			expect(second.toWrite.map((w) => w.file)).toEqual([stablePath]);
			expect(second.toDelete).toEqual([]);
			expect(readFileSync(stablePath, "utf8")).toBe(written);
		}),
	);

	it.effect("deletes a branch-authored -2 sibling from an earlier run, leaving one file", () =>
		Effect.gen(function* () {
			const { dir, stablePath } = makeMergeBaseFixture();
			dirs.push(dir);
			// What the pre-#932 rule wrote on this branch: B's rows, From at the merge base.
			const sibling = join(dir, ".changeset", "fix-lib-deps-2.md");
			writeFileSync(
				sibling,
				[
					"---",
					'"@fix/lib": patch',
					"---",
					"",
					"## Dependencies",
					"",
					"| Dependency | Type | Action | From | To |",
					"| --- | --- | --- | --- | --- |",
					"| left-pad | dependency | updated | ^1.1.0 | ^1.2.0 |",
					"",
				].join("\n"),
			);

			const { plan, result } = yield* Effect.gen(function* () {
				const svc = yield* DepsRegen;
				const plan = yield* svc.plan({ cwd: dir });
				const result = yield* svc.execute(plan);
				return { plan, result };
			}).pipe(Effect.provide(liveFor(dir)));

			expect(plan.toWrite.map((w) => w.file)).toEqual([stablePath]);
			expect(plan.toDelete).toEqual([{ file: sibling, package: "@fix/lib" }]);
			expect(result.deleted).toEqual([sibling]);
			expect(existsSync(sibling)).toBe(false);
			expect(readFileSync(stablePath, "utf8")).toContain("| left-pad | dependency | updated | 1.0.0 | ^1.2.0 |");
		}),
	);

	it.effect("a merge-base file turned prose on the branch is left alone; the rows go to -2", () =>
		Effect.gen(function* () {
			const { dir, stablePath } = makeMergeBaseFixture();
			dirs.push(dir);
			const prose = ["---", '"@fix/lib": patch', "---", "", "## Bug Fixes", "", "- Hand-written note.", ""].join("\n");
			writeFileSync(stablePath, prose);

			const plan = yield* Effect.gen(function* () {
				const svc = yield* DepsRegen;
				const plan = yield* svc.plan({ cwd: dir });
				yield* svc.execute(plan);
				return plan;
			}).pipe(Effect.provide(liveFor(dir)));

			const sibling = join(dir, ".changeset", "fix-lib-deps-2.md");
			expect(plan.toWrite.map((w) => w.file)).toEqual([sibling]);
			expect(plan.toWrite[0]?.merge).toBeUndefined();
			expect(plan.toDelete).toEqual([]);
			expect(readFileSync(stablePath, "utf8")).toBe(prose);
		}),
	);
});

describe("DepsRegenDefault — config-dependency bump between refs (#674 / effected#794)", () => {
	const dirs: string[] = [];

	afterEach(() => {
		while (dirs.length > 0) {
			const d = dirs.pop();
			if (d) rmSync(d, { recursive: true, force: true });
		}
	});

	const PLUGIN = "@fix/plugin";

	/** A pnpmfile whose `updateConfig` hook injects one `effect:peers` catalog. */
	const pnpmfileInjecting = (effectVersion: string): string =>
		[
			"export const hooks = {",
			"\tupdateConfig(config) {",
			`\t\tconfig.catalogs = { ...(config.catalogs ?? {}), "effect:peers": { effect: ${JSON.stringify(effectVersion)} } };`,
			"\t\treturn config;",
			"\t},",
			"};",
			"",
		].join("\n");

	const workspaceYamlDeclaring = (version: string): string =>
		`packages:\n  - "packages/*"\nconfigDependencies:\n  "${PLUGIN}": ${version}+sha512-AAAA\n`;

	/**
	 * The disputed case, on disk. The committed base declares `@fix/plugin`
	 * `0.8.15`, whose pnpmfile injects `effect:peers` at `rc.115`; the
	 * working tree bumps the declaration to `0.9.0` (rc.116). The LIVE
	 * `node_modules/.pnpm-config` holds 0.9.0 — the shape after
	 * `pnpm install` — so the merge-base side can only be answered from the
	 * store, which `node_modules/.modules.yaml` points at. Nothing about the
	 * one package's manifest changes between the refs; only the hook does.
	 */
	function makeBumpFixture(): string {
		const dir = mkdtempSync(join(tmpdir(), "depsregen-hookbump-"));

		writeFileSync(
			join(dir, "package.json"),
			`${JSON.stringify({ name: "fixture-root", version: "0.0.0", private: true }, null, 2)}\n`,
		);
		writeFileSync(join(dir, "pnpm-workspace.yaml"), workspaceYamlDeclaring("0.8.15"));
		writeFileSync(join(dir, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");
		writeFileSync(join(dir, ".gitignore"), "node_modules/\nstore/\n");

		const pkgDir = join(dir, "packages", "lib");
		mkdirSync(pkgDir, { recursive: true });
		writeFileSync(
			join(pkgDir, "package.json"),
			`${JSON.stringify(
				{
					name: "@fix/lib",
					version: "1.0.0",
					dependencies: { "left-pad": "^1.0.0" },
					peerDependencies: { effect: "catalog:effect:peers" },
				},
				null,
				2,
			)}\n`,
		);

		mkdirSync(join(dir, ".changeset"), { recursive: true });
		writeFileSync(
			join(dir, ".changeset", "config.json"),
			`${JSON.stringify(
				{
					$schema: "https://unpkg.com/@changesets/config@3.1.1/schema.json",
					changelog: ["@savvy-web/changesets/changelog", {}],
					commit: false,
					access: "public",
					baseBranch: "main",
					updateInternalDependencies: "patch",
					ignore: [],
				},
				null,
				2,
			)}\n`,
		);

		// Live install: .pnpm-config holds the NEW version.
		const installed = join(dir, "node_modules", ".pnpm-config", PLUGIN);
		mkdirSync(installed, { recursive: true });
		writeFileSync(join(installed, "package.json"), `${JSON.stringify({ name: PLUGIN, version: "0.9.0" })}\n`);
		writeFileSync(join(installed, "pnpmfile.mjs"), pnpmfileInjecting("4.0.0-rc.116"));

		// Store: links/<name>/<version>/<hash>/node_modules/<name> holds the OLD one.
		const store = join(dir, "store");
		const stored = join(store, "links", PLUGIN, "0.8.15", "deadbeef", "node_modules", PLUGIN);
		mkdirSync(stored, { recursive: true });
		writeFileSync(join(stored, "package.json"), `${JSON.stringify({ name: PLUGIN, version: "0.8.15" })}\n`);
		writeFileSync(join(stored, "pnpmfile.mjs"), pnpmfileInjecting("4.0.0-rc.115"));
		writeFileSync(join(dir, "node_modules", ".modules.yaml"), `storeDir: ${JSON.stringify(store)}\n`);

		git(dir, "init", "--quiet", "-b", "main");
		git(dir, "add", "-A");
		git(dir, "commit", "--quiet", "-m", "base commit");

		// Working-tree-only bump of the config dependency.
		writeFileSync(join(dir, "pnpm-workspace.yaml"), workspaceYamlDeclaring("0.9.0"));

		return dir;
	}

	it.effect("emits the peerDependency row a hook-only catalog moved across the bump", () =>
		Effect.gen(function* () {
			const dir = makeBumpFixture();
			dirs.push(dir);

			const plan = yield* Effect.gen(function* () {
				const svc = yield* DepsRegen;
				return yield* svc.plan({ cwd: dir });
			}).pipe(Effect.provide(liveFor(dir)));

			expect(plan.toWrite.map((w) => w.package)).toEqual(["@fix/lib"]);
			const rows = plan.toWrite[0]?.diff.rows ?? [];
			const peer = rows.find((r) => r.dependency === "effect" && r.type === "peerDependency");
			expect(peer).toBeDefined();
			expect(peer?.from).toBe("4.0.0-rc.115");
			expect(peer?.to).toBe("4.0.0-rc.116");
		}),
	);

	it.effect("fails with HookReplayError when the graph does not replay a declared config dependency", () =>
		Effect.gen(function* () {
			const dir = makeBumpFixture();
			dirs.push(dir);

			// Same graph shape as makeDepsRegenDefault, but over Workspaces.layerWithGit —
			// the NON-replaying (noop-hooks) composite. Without the guard this plan
			// would succeed with zero peer rows: the exact silent omission of #674.
			const kit = Workspaces.layerWithGit({ cwd: dir });
			const configGraph = ChangesetConfig.layer.pipe(Layer.provide(ChangesetConfigReader.layer));
			const noopLive = DepsRegen.layer
				.pipe(
					Layer.provide(ConfigInspector.layer.pipe(Layer.provide(Layer.mergeAll(ChangesetConfigReader.layer, kit)))),
					Layer.provide(SilkPublishability.layerAdaptive.pipe(Layer.provide(Layer.mergeAll(configGraph, kit)))),
					Layer.provide(configGraph),
					Layer.provide(kit),
				)
				.pipe(Layer.provide(NodeServices.layer));

			const error = yield* Effect.gen(function* () {
				const svc = yield* DepsRegen;
				return yield* svc.plan({ cwd: dir });
			}).pipe(Effect.provide(noopLive), Effect.flip);

			expect(error._tag).toBe("HookReplayError");
			if (error._tag === "HookReplayError") {
				expect(error.missing).toEqual([PLUGIN]);
				expect(error.declared).toEqual({ [PLUGIN]: "0.8.15" });
			}
		}),
	);
});

describe("DepsRegenDefault — long-lived host sees worktree changes between plans (#715)", () => {
	const dirs: string[] = [];

	afterEach(() => {
		while (dirs.length > 0) {
			const d = dirs.pop();
			if (d) rmSync(d, { recursive: true, force: true });
		}
	});

	const PLUGIN = "@fix/plugin";

	/** A pnpmfile whose `updateConfig` hook injects one `effect:peers` catalog. */
	const pnpmfileInjecting = (effectVersion: string): string =>
		[
			"export const hooks = {",
			"\tupdateConfig(config) {",
			`\t\tconfig.catalogs = { ...(config.catalogs ?? {}), "effect:peers": { effect: ${JSON.stringify(effectVersion)} } };`,
			"\t\treturn config;",
			"\t},",
			"};",
			"",
		].join("\n");

	const workspaceYamlDeclaring = (version: string): string =>
		`packages:\n  - "packages/*"\nconfigDependencies:\n  "${PLUGIN}": ${version}+sha512-AAAA\n`;

	/** Install `version` of the plugin as the LIVE `.pnpm-config` copy, as `pnpm install` would. */
	const installPlugin = (dir: string, version: string, effectVersion: string): void => {
		const installed = join(dir, "node_modules", ".pnpm-config", PLUGIN);
		mkdirSync(installed, { recursive: true });
		writeFileSync(join(installed, "package.json"), `${JSON.stringify({ name: PLUGIN, version })}\n`);
		writeFileSync(join(installed, "pnpmfile.mjs"), pnpmfileInjecting(effectVersion));
	};

	/**
	 * One public package over a committed base, with an injected base-time
	 * `root/package.json`, `pnpm-workspace.yaml` and `pnpm-lock.yaml` supplied
	 * by the caller. The worktree starts IDENTICAL to the base, so the first
	 * `plan()` is a no-op that primes every kit memo.
	 */
	function makeFixture(files: {
		readonly workspaceYaml: string;
		readonly lockfile?: string;
		readonly lib: Record<string, unknown>;
		readonly setup?: (dir: string) => void;
	}): string {
		const dir = mkdtempSync(join(tmpdir(), "depsregen-longlived-"));
		writeFileSync(
			join(dir, "package.json"),
			`${JSON.stringify({ name: "fixture-root", version: "0.0.0", private: true }, null, 2)}\n`,
		);
		writeFileSync(join(dir, "pnpm-workspace.yaml"), files.workspaceYaml);
		writeFileSync(join(dir, "pnpm-lock.yaml"), files.lockfile ?? "lockfileVersion: '9.0'\n");
		writeFileSync(join(dir, ".gitignore"), "node_modules/\nstore/\n");
		const pkgDir = join(dir, "packages", "lib");
		mkdirSync(pkgDir, { recursive: true });
		writeFileSync(
			join(pkgDir, "package.json"),
			`${JSON.stringify({ name: "@fix/lib", version: "1.0.0", ...files.lib }, null, 2)}\n`,
		);
		mkdirSync(join(dir, ".changeset"), { recursive: true });
		writeFileSync(
			join(dir, ".changeset", "config.json"),
			`${JSON.stringify(
				{
					$schema: "https://unpkg.com/@changesets/config@3.1.1/schema.json",
					changelog: ["@savvy-web/changesets/changelog", {}],
					commit: false,
					access: "public",
					baseBranch: "main",
					updateInternalDependencies: "patch",
					ignore: [],
				},
				null,
				2,
			)}\n`,
		);
		files.setup?.(dir);
		git(dir, "init", "--quiet", "-b", "main");
		git(dir, "add", "-A");
		git(dir, "commit", "--quiet", "-m", "base commit");
		return dir;
	}

	/**
	 * Plan, run `mutate` against the tree, plan again — both through ONE built
	 * layer, the lifetime the savvy-mcp server gives its DepsRegen.
	 */
	const planTwice = (dir: string, mutate: () => void) =>
		Effect.gen(function* () {
			const svc = yield* DepsRegen;
			const first = yield* svc.plan({ cwd: dir });
			mutate();
			const second = yield* svc.plan({ cwd: dir });
			return { first, second };
		}).pipe(Effect.provide(liveFor(dir)));

	it.effect("replays a config dependency bumped after the first plan instead of failing HookReplayError", () =>
		Effect.gen(function* () {
			const dir = makeFixture({
				workspaceYaml: workspaceYamlDeclaring("0.8.15"),
				lib: { peerDependencies: { effect: "catalog:effect:peers" } },
				setup: (d) => {
					installPlugin(d, "0.8.15", "4.0.0-rc.115");
					// The store keeps the merge-base version once the install moves on.
					const store = join(d, "store");
					const stored = join(store, "links", PLUGIN, "0.8.15", "deadbeef", "node_modules", PLUGIN);
					mkdirSync(stored, { recursive: true });
					writeFileSync(join(stored, "package.json"), `${JSON.stringify({ name: PLUGIN, version: "0.8.15" })}\n`);
					writeFileSync(join(stored, "pnpmfile.mjs"), pnpmfileInjecting("4.0.0-rc.115"));
					writeFileSync(join(d, "node_modules", ".modules.yaml"), `storeDir: ${JSON.stringify(store)}\n`);
				},
			});
			dirs.push(dir);

			// A branch switch plus `pnpm install`: the declaration AND the live
			// install both move to 0.9.0 between the two calls.
			const { first, second } = yield* planTwice(dir, () => {
				writeFileSync(join(dir, "pnpm-workspace.yaml"), workspaceYamlDeclaring("0.9.0"));
				installPlugin(dir, "0.9.0", "4.0.0-rc.116");
			});

			expect(first.toWrite).toEqual([]);
			expect(second.toWrite.map((w) => w.package)).toEqual(["@fix/lib"]);
			const peer = second.toWrite[0]?.diff.rows.find((r) => r.dependency === "effect" && r.type === "peerDependency");
			expect(peer?.from).toBe("4.0.0-rc.115");
			expect(peer?.to).toBe("4.0.0-rc.116");
		}),
	);

	it.effect("resolves catalog: specifiers against an inline catalog edited after the first plan", () =>
		Effect.gen(function* () {
			const inlineCatalog = (range: string): string =>
				`packages:\n  - "packages/*"\ncatalog:\n  left-pad: ${JSON.stringify(range)}\n`;
			const dir = makeFixture({
				workspaceYaml: inlineCatalog("^1.0.0"),
				lib: { dependencies: { "left-pad": "catalog:" } },
			});
			dirs.push(dir);

			const { first, second } = yield* planTwice(dir, () => {
				writeFileSync(join(dir, "pnpm-workspace.yaml"), inlineCatalog("^1.1.0"));
			});

			expect(first.toWrite).toEqual([]);
			const rows = second.toWrite[0]?.diff.rows ?? [];
			expect(rows.map((r) => [r.dependency, r.type, r.from, r.to])).toEqual([
				["left-pad", "dependency", "^1.0.0", "^1.1.0"],
			]);
		}),
	);

	it.effect("resolves catalog: specifiers against a lockfile-recorded catalog changed after the first plan", () =>
		Effect.gen(function* () {
			const lockfileCatalog = (range: string, version: string): string =>
				[
					"lockfileVersion: '9.0'",
					"",
					"settings:",
					"  autoInstallPeers: true",
					"  excludeLinksFromLockfile: false",
					"",
					"catalogs:",
					"  default:",
					"    left-pad:",
					`      specifier: ${range}`,
					`      version: ${version}`,
					"",
					"importers:",
					"",
					"  .: {}",
					"",
					"  packages/lib:",
					"    dependencies:",
					"      left-pad:",
					"        specifier: 'catalog:'",
					`        version: ${version}`,
					"",
				].join("\n");
			const dir = makeFixture({
				workspaceYaml: 'packages:\n  - "packages/*"\n',
				lockfile: lockfileCatalog("^1.0.0", "1.0.0"),
				lib: { dependencies: { "left-pad": "catalog:" } },
			});
			dirs.push(dir);

			const { first, second } = yield* planTwice(dir, () => {
				writeFileSync(join(dir, "pnpm-lock.yaml"), lockfileCatalog("^1.1.0", "1.1.0"));
			});

			expect(first.toWrite).toEqual([]);
			const rows = second.toWrite[0]?.diff.rows ?? [];
			expect(rows.map((r) => [r.dependency, r.type, r.from, r.to])).toEqual([
				["left-pad", "dependency", "^1.0.0", "^1.1.0"],
			]);
		}),
	);

	it.effect("re-reads a moving branch-name ref passed as `to` after it advances", () =>
		Effect.gen(function* () {
			const dir = makeFixture({
				workspaceYaml: 'packages:\n  - "packages/*"\n',
				lib: { dependencies: { "left-pad": "^1.0.0" } },
			});
			dirs.push(dir);
			const base = git(dir, "rev-parse", "HEAD").trim();
			git(dir, "branch", "feature");

			// `to: "feature"` names a branch, not a commit: the kit caches at(ref)
			// per ref STRING, so the second plan must not be served the branch's
			// first-seen commit after it moves.
			const { first, second } = yield* Effect.gen(function* () {
				const svc = yield* DepsRegen;
				const first = yield* svc.plan({ cwd: dir, from: base, to: "feature" });
				git(dir, "checkout", "--quiet", "feature");
				const pkgJsonPath = join(dir, "packages", "lib", "package.json");
				const raw = JSON.parse(readFileSync(pkgJsonPath, "utf8")) as { dependencies: Record<string, string> };
				raw.dependencies["left-pad"] = "^1.1.0";
				writeFileSync(pkgJsonPath, `${JSON.stringify(raw, null, 2)}\n`);
				git(dir, "commit", "--quiet", "-am", "bump on feature");
				const second = yield* svc.plan({ cwd: dir, from: base, to: "feature" });
				return { first, second };
			}).pipe(Effect.provide(liveFor(dir)));

			expect(first.toWrite).toEqual([]);
			const rows = second.toWrite[0]?.diff.rows ?? [];
			expect(rows.map((r) => [r.dependency, r.from, r.to])).toEqual([["left-pad", "^1.0.0", "^1.1.0"]]);
		}),
	);

	it.effect("reports a manifest edit made after the first plan", () =>
		Effect.gen(function* () {
			const dir = makeFixture({
				workspaceYaml: 'packages:\n  - "packages/*"\n',
				lib: { dependencies: { "left-pad": "^1.0.0" } },
			});
			dirs.push(dir);

			const { first, second } = yield* planTwice(dir, () => {
				const pkgJsonPath = join(dir, "packages", "lib", "package.json");
				const raw = JSON.parse(readFileSync(pkgJsonPath, "utf8")) as { dependencies: Record<string, string> };
				raw.dependencies["is-odd"] = "^3.0.0";
				writeFileSync(pkgJsonPath, `${JSON.stringify(raw, null, 2)}\n`);
			});

			expect(first.toWrite).toEqual([]);
			const rows = second.toWrite[0]?.diff.rows ?? [];
			expect(rows.map((r) => [r.dependency, r.type])).toEqual([["is-odd", "dependency"]]);
		}),
	);
});

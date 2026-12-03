import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NodeFileSystem } from "@effect/platform-node";
import { afterEach, beforeEach, describe, expect, it } from "@effect/vitest";
import { ManagedSection } from "@effected/templates";
import { savvyBasePreamble } from "@savvy-web/silk-effects";
import { Effect, Layer, Logger, Path } from "effect";
import { generateManagedContent, runCommitInit } from "../../src/commands/commit/init.js";
import { Capture } from "../utils/capture.js";

/** Test layer combining NodeFileSystem and the report environment, with logs silenced. */
const TestLayer = Layer.provideMerge(
	ManagedSection.layer,
	Layer.mergeAll(NodeFileSystem.layer, Path.layer, Capture.env),
).pipe(Layer.provide(Logger.layer([])));

/** Marker format used by silk-effects ManagedSection for "savvy-commit" tool. */
const BEGIN_MARKER = "# --- BEGIN SAVVY-COMMIT MANAGED SECTION ---";
const END_MARKER = "# --- END SAVVY-COMMIT MANAGED SECTION ---";

describe("generateManagedContent", () => {
	it("is the one-line savvy-commit tool invocation with the config path", () => {
		const content = generateManagedContent("lib/configs/commitlint.config.ts");
		expect(content).toBe('in_ci || pm_exec commitlint --config "$ROOT/lib/configs/commitlint.config.ts" --edit "$1"');
	});

	it("calls the shared pm_exec helper (PM dispatch lives in savvy-base)", () => {
		const content = generateManagedContent("commitlint.config.ts");
		expect(content).toContain("pm_exec commitlint");
		expect(content).toContain("in_ci ||");
		expect(content).not.toContain("detect_pm");
		expect(content).not.toContain("$GITHUB_ACTIONS");
	});
});

describe("savvyBasePreamble (shared, re-exported from silk-effects)", () => {
	it("defines ROOT, in_ci, detect_pm, PM and pm_exec with bun x and exec semantics", () => {
		const preamble = savvyBasePreamble();
		expect(preamble).toContain("ROOT=$(git rev-parse --show-toplevel)");
		expect(preamble).toContain("in_ci()");
		expect(preamble).toContain("detect_pm()");
		expect(preamble).toContain("PM=$(detect_pm)");
		expect(preamble).toContain("pnpm exec");
		expect(preamble).toContain("yarn exec");
		expect(preamble).toContain("bun x");
		expect(preamble).toContain("npx --no --");
		expect(preamble).not.toContain("yarn dlx");
	});
});

describe("runCommitInit Effect program", () => {
	const testDir = "/tmp/commitlint-init-test";
	let originalCwd: string;

	beforeEach(() => {
		originalCwd = process.cwd();
		rmSync(testDir, { recursive: true, force: true });
		mkdirSync(testDir, { recursive: true });
		process.chdir(testDir);
	});

	afterEach(() => {
		process.chdir(originalCwd);
		rmSync(testDir, { recursive: true, force: true });
	});

	it.effect("prints what it created and its closing line on stdout", () =>
		Effect.gen(function* () {
			const out: string[] = [];
			yield* Effect.provide(runCommitInit({ force: false, config: "commitlint.config.ts" }), TestLayer).pipe(
				Effect.provide(Capture.layer(out)),
			);
			// One print per completed step, so a mid-run failure still shows what was written.
			expect(out).toEqual([
				"commitlint",
				"✓ Synced .husky/commit-msg (Created, Created)",
				"✓ Synced .husky/post-checkout",
				"✓ Synced .husky/post-merge",
				"✓ Synced .husky/post-commit",
				"✓ Created commitlint.config.ts",
				"\n✓ Install @commitlint/cli if it is not already installed",
			]);
		}),
	);

	it.effect("still shows the hooks it wrote when a later step fails", () =>
		Effect.gen(function* () {
			// A FILE where the config's directory must go: the hooks sync, then makeDirectory fails.
			writeFileSync(join(testDir, "blocker"), "");
			const out: string[] = [];
			yield* Effect.flip(
				Effect.provide(runCommitInit({ force: false, config: "blocker/commitlint.config.ts" }), TestLayer).pipe(
					Effect.provide(Capture.layer(out)),
				),
			);
			expect(out).toEqual([
				"commitlint",
				"✓ Synced .husky/commit-msg (Created, Created)",
				"✓ Synced .husky/post-checkout",
				"✓ Synced .husky/post-merge",
				"✓ Synced .husky/post-commit",
			]);
		}),
	);

	it.effect("creates hook and config files from scratch", () =>
		Effect.gen(function* () {
			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			const hookContent = readFileSync(join(testDir, ".husky/commit-msg"), "utf8");
			expect(hookContent).toContain(BEGIN_MARKER);
			expect(hookContent).toContain(END_MARKER);
			expect(hookContent).toContain("#!/usr/bin/env sh");

			const configContent = readFileSync(join(testDir, "commitlint.config.ts"), "utf8");
			expect(configContent).toContain("CommitlintConfig");
		}),
	);

	it.effect("updates existing hook file with managed section", () =>
		Effect.gen(function* () {
			mkdirSync(join(testDir, ".husky"), { recursive: true });
			writeFileSync(join(testDir, ".husky/commit-msg"), "#!/usr/bin/env sh\n# my custom hook\n");

			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			const hookContent = readFileSync(join(testDir, ".husky/commit-msg"), "utf8");
			expect(hookContent).toContain("# my custom hook");
			expect(hookContent).toContain(BEGIN_MARKER);
			expect(hookContent).toContain(END_MARKER);
		}),
	);

	it.effect("replaces existing managed section on update", () =>
		Effect.gen(function* () {
			mkdirSync(join(testDir, ".husky"), { recursive: true });
			const oldContent = `#!/usr/bin/env sh\n${BEGIN_MARKER}\nold content\n${END_MARKER}\n`;
			writeFileSync(join(testDir, ".husky/commit-msg"), oldContent);

			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			const hookContent = readFileSync(join(testDir, ".husky/commit-msg"), "utf8");
			expect(hookContent).not.toContain("old content");
			expect(hookContent).toContain(BEGIN_MARKER);
			expect(hookContent).toContain("commitlint");
		}),
	);

	it.effect("fails on a hook that is not valid UTF-8 and leaves its bytes alone", () =>
		Effect.gen(function* () {
			mkdirSync(join(testDir, ".husky"), { recursive: true });
			// 0xFF is never valid UTF-8; a lenient read would write it back as U+FFFD.
			const original = Buffer.concat([Buffer.from("#!/usr/bin/env sh\n# caf"), Buffer.from([0xff]), Buffer.from("\n")]);
			writeFileSync(join(testDir, ".husky/commit-msg"), original);

			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			const error = yield* Effect.flip(Effect.provide(handler, TestLayer));

			expect(error).toMatchObject({ _tag: "SectionFileError", operation: "read", path: ".husky/commit-msg" });
			// The cause is `@effected/files`' typed read error; the platform reason sits one level down.
			expect(error).toHaveProperty("cause._tag", "AtomicFileReadError");
			expect(error).toHaveProperty("cause.cause.reason._tag", "InvalidData");
			expect(readFileSync(join(testDir, ".husky/commit-msg")).equals(original)).toBe(true);
		}),
	);

	it.effect("force-overwrites entire hook file", () =>
		Effect.gen(function* () {
			mkdirSync(join(testDir, ".husky"), { recursive: true });
			writeFileSync(join(testDir, ".husky/commit-msg"), "#!/usr/bin/env sh\n# custom\n");

			const handler = runCommitInit({ force: true, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			const hookContent = readFileSync(join(testDir, ".husky/commit-msg"), "utf8");
			expect(hookContent).not.toContain("# custom");
			expect(hookContent).toContain(BEGIN_MARKER);
			expect(hookContent).toContain("# --- BEGIN SAVVY-BASE MANAGED SECTION ---");
			expect(hookContent).toContain("pm_exec commitlint");
		}),
	);

	it.effect("does not overwrite existing config without force", () =>
		Effect.gen(function* () {
			writeFileSync(join(testDir, "commitlint.config.ts"), "// existing config");

			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			const configContent = readFileSync(join(testDir, "commitlint.config.ts"), "utf8");
			expect(configContent).toBe("// existing config");
		}),
	);

	it.effect("overwrites existing config with force", () =>
		Effect.gen(function* () {
			writeFileSync(join(testDir, "commitlint.config.ts"), "// existing config");

			const handler = runCommitInit({ force: true, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			const configContent = readFileSync(join(testDir, "commitlint.config.ts"), "utf8");
			expect(configContent).toContain("CommitlintConfig");
		}),
	);

	it.effect("creates nested config directories", () =>
		Effect.gen(function* () {
			const handler = runCommitInit({ force: false, config: "lib/configs/commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			const configContent = readFileSync(join(testDir, "lib/configs/commitlint.config.ts"), "utf8");
			expect(configContent).toContain("CommitlintConfig");
		}),
	);

	it.effect("rejects absolute config paths", () =>
		Effect.gen(function* () {
			const handler = runCommitInit({ force: false, config: "/absolute/path/config.ts" });
			// `Effect.flip` proves the rejection arrives through the TYPED error
			// channel; the old `runPromiseExit` + `_tag === "Failure"` check would
			// also have passed if the path had escaped as a defect.
			const error = yield* Effect.flip(Effect.provide(handler, TestLayer));
			expect(error).toBeInstanceOf(Error);
			expect(error.message).toBe("Config path must be relative to repository root, not absolute");
		}),
	);

	it.effect("writes savvy-base before savvy-commit in commit-msg", () =>
		Effect.gen(function* () {
			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			const hookContent = readFileSync(join(testDir, ".husky/commit-msg"), "utf8");
			const baseIdx = hookContent.indexOf("# --- BEGIN SAVVY-BASE MANAGED SECTION ---");
			const commitIdx = hookContent.indexOf(BEGIN_MARKER);
			expect(baseIdx).toBeGreaterThanOrEqual(0);
			expect(commitIdx).toBeGreaterThanOrEqual(0);
			expect(baseIdx).toBeLessThan(commitIdx);
			expect(hookContent).toContain("pm_exec commitlint --config");
		}),
	);

	it.effect("creates savvy-hooks hygiene in post-checkout, post-merge, and post-commit", () =>
		Effect.gen(function* () {
			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			for (const hook of [".husky/post-checkout", ".husky/post-merge", ".husky/post-commit"]) {
				const content = readFileSync(join(testDir, hook), "utf8");
				expect(content).toContain("# --- BEGIN SAVVY-HOOKS MANAGED SECTION ---");
				expect(content).toContain("git config core.fileMode false");
				expect(content).toContain("#!/usr/bin/env sh");
			}
		}),
	);

	it.effect("writes savvy-toolchain into post-checkout and post-merge but not post-commit", () =>
		Effect.gen(function* () {
			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			// Drift becomes true on a pull or a branch switch, which is when these two
			// fire. post-commit fires on every commit — noisier than the drift warrants.
			for (const hook of [".husky/post-checkout", ".husky/post-merge"]) {
				const content = readFileSync(join(testDir, hook), "utf8");
				expect(content).toContain("# --- BEGIN SAVVY-TOOLCHAIN MANAGED SECTION ---");
				expect(content).toContain("# --- END SAVVY-TOOLCHAIN MANAGED SECTION ---");
				expect(content).toContain("devEngines.packageManager");
			}

			const postCommit = readFileSync(join(testDir, ".husky/post-commit"), "utf8");
			expect(postCommit).toContain("# --- BEGIN SAVVY-HOOKS MANAGED SECTION ---");
			expect(postCommit).not.toContain("# --- BEGIN SAVVY-TOOLCHAIN MANAGED SECTION ---");
		}),
	);

	it.effect("writes savvy-install into post-checkout and post-merge but not post-commit", () =>
		Effect.gen(function* () {
			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);

			// The two hooks get DIFFERENT install blocks: post-checkout is handed the
			// commit pair and the branch flag, post-merge has to recover its range from
			// ORIG_HEAD. Asserting the shared marker alone would pass with both hooks
			// carrying the same wrong variant.
			const postCheckout = readFileSync(join(testDir, ".husky/post-checkout"), "utf8");
			expect(postCheckout).toContain("# --- BEGIN SAVVY-INSTALL MANAGED SECTION ---");
			expect(postCheckout).toContain('[ "$3" = "1" ]');
			expect(postCheckout).toContain('install_from="$1"');
			expect(postCheckout).not.toContain("ORIG_HEAD");

			const postMerge = readFileSync(join(testDir, ".husky/post-merge"), "utf8");
			expect(postMerge).toContain("# --- BEGIN SAVVY-INSTALL MANAGED SECTION ---");
			expect(postMerge).toContain("ORIG_HEAD");
			expect(postMerge).not.toContain('[ "$3" = "1" ]');

			// post-commit fires on every commit; an install there would be intolerable.
			const postCommit = readFileSync(join(testDir, ".husky/post-commit"), "utf8");
			expect(postCommit).not.toContain("# --- BEGIN SAVVY-INSTALL MANAGED SECTION ---");
		}),
	);

	it.effect("is idempotent across repeated runs", () =>
		Effect.gen(function* () {
			const handler = runCommitInit({ force: false, config: "commitlint.config.ts" });
			yield* Effect.provide(handler, TestLayer);
			const first = readFileSync(join(testDir, ".husky/commit-msg"), "utf8");

			yield* Effect.provide(handler, TestLayer);
			const second = readFileSync(join(testDir, ".husky/commit-msg"), "utf8");
			expect(second).toBe(first);
		}),
	);
});

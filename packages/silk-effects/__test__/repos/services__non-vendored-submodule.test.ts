import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import { Git } from "@effected/git";
import { GitFixture } from "@effected/git/testing";
import { Effect, Layer } from "effect";
import { ReposConfigStore } from "../../src/repos/services/config-store.js";
import { ReposDrift } from "../../src/repos/services/drift.js";
import { ReposLockdown } from "../../src/repos/services/lockdown.js";
import { ReposManager } from "../../src/repos/services/manager.js";

/**
 * #933: a submodule mounted OUTSIDE `.repos/` (okfit's `okfit bundles add`
 * mounts a knowledge repo at `bundles/shared`) belongs to its own tool. No
 * `ReposManager` action may rewrite, lock or stage-over its `.gitmodules`
 * section, local config or worktree, and an explicit request to act on it is
 * refused with a typed error.
 *
 * Real git on real tmpdirs, like the sibling manager suites: the property is
 * about git's own state (index, local config, `.gitmodules` bytes, file
 * modes), which memfs cannot model.
 */

const REAL_GIT_TIMEOUT = { timeout: 60_000 };
const OUTSIDER_PATH = "bundles/shared";

function git(cwd: string, ...args: string[]): string {
	return execFileSync("git", args, {
		cwd,
		encoding: "utf8",
		env: { ...process.env, ...GitFixture.env },
		stdio: ["ignore", "pipe", "pipe"],
	});
}

function makeUpstream(): string {
	const up = mkdtempSync(join(tmpdir(), "repos-nonvendored-upstream-"));
	git(up, "init", "--quiet", "-b", "main");
	writeFileSync(join(up, "README.md"), "# upstream\n");
	git(up, "add", "-A");
	git(up, "commit", "--quiet", "-m", "initial");
	git(up, "tag", "1.0.0");
	return up;
}

const reposLockdownLayer = ReposLockdown.layer.pipe(Layer.provide(NodeServices.layer));
const gitLayer = Git.layer.pipe(Layer.provide(NodeServices.layer));
const configStoreLayer = ReposConfigStore.layer.pipe(Layer.provide(NodeServices.layer));

const managerLayer = Layer.mergeAll(ReposManager.layer, GitFixture.layer).pipe(
	Layer.provide(configStoreLayer),
	Layer.provide(gitLayer),
	Layer.provide(reposLockdownLayer),
	Layer.provide(NodeServices.layer),
);
const driftLayer = ReposDrift.layer.pipe(
	Layer.provide(configStoreLayer),
	Layer.provide(gitLayer),
	Layer.provide(NodeServices.layer),
);
const fullLayer = Layer.mergeAll(managerLayer, driftLayer, GitFixture.layer);

/** The `[submodule "<name>"]` block of a `.gitmodules` text, up to the next section header. */
function sectionOf(gitmodules: string, name: string): string {
	const start = gitmodules.indexOf(`[submodule "${name}"]`);
	if (start < 0) {
		throw new Error(`no [submodule "${name}"] section`);
	}
	const next = gitmodules.indexOf("[submodule ", start + 1);
	return next < 0 ? gitmodules.slice(start) : gitmodules.slice(start, next);
}

/** Everything about the outsider a silk action could disturb. */
function snapshot(host: string) {
	const mode = (rel: string) => statSync(join(host, rel)).mode & 0o777;
	return {
		section: sectionOf(readFileSync(join(host, ".gitmodules"), "utf8"), OUTSIDER_PATH),
		dirMode: mode(OUTSIDER_PATH),
		fileMode: mode(`${OUTSIDER_PATH}/README.md`),
		head: git(join(host, OUTSIDER_PATH), "rev-parse", "HEAD").trim(),
		gitlink: git(host, "ls-files", "--stage", OUTSIDER_PATH).trim(),
		localConfig: git(host, "config", "--local", "--get-regexp", `^submodule\\.${OUTSIDER_PATH}\\.`).trim(),
	};
}

/**
 * A host with one vendored `spec` entry and one outsider submodule. The
 * outsider's `.gitmodules` section is hand-formatted (comment, odd spacing,
 * a `branch` key) so any parse-and-rewrite of the file would show.
 */
function makeHostWithOutsider() {
	const specUp = makeUpstream();
	const outsiderUp = makeUpstream();
	const host = mkdtempSync(join(tmpdir(), "repos-nonvendored-host-"));
	git(host, "init", "--quiet", "-b", "main");
	writeFileSync(join(host, "README.md"), "# host\n");
	git(host, "add", "-A");
	git(host, "commit", "--quiet", "-m", "initial");
	mkdirSync(join(host, "bundles"), { recursive: true });
	git(host, "submodule", "add", `file://${outsiderUp}`, OUTSIDER_PATH);
	const gitmodules = readFileSync(join(host, ".gitmodules"), "utf8");
	writeFileSync(
		join(host, ".gitmodules"),
		gitmodules.replace(
			`\turl = file://${outsiderUp}\n`,
			`\t# pinned by okfit, not silk\n\turl   =   file://${outsiderUp}\n\tbranch = main\n`,
		),
	);
	git(host, "add", ".gitmodules", OUTSIDER_PATH);
	git(host, "commit", "--quiet", "-m", "okfit bundles add");
	return { host, specUp, outsiderUp };
}

describe("ReposManager actions leave a non-.repos/ submodule alone — real git (#933)", REAL_GIT_TIMEOUT, () => {
	it.effect("add, sync (url reconcile), pin, rename, restore, remove: the outsider is byte- and mode-identical", () =>
		Effect.gen(function* () {
			const { host, specUp } = makeHostWithOutsider();
			const specUp2 = makeUpstream();
			const before = snapshot(host);
			// The hand-formatting survived the setup (guards the fixture itself).
			expect(before.section).toContain("# pinned by okfit, not silk");
			expect(before.section).toContain("url   =   ");

			const manager = yield* ReposManager;
			const drift = yield* ReposDrift;

			yield* manager.add(host, { url: `file://${specUp}`, ref: "1.0.0", purpose: "spec", name: "spec" });
			expect(snapshot(host)).toEqual(before);

			// Re-point the manifest at a new url so sync REWRITES `.gitmodules`.
			const manifestPath = join(host, ".repos", "config.json");
			const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { repos: Record<string, { url: string }> };
			manifest.repos.spec = { ...(manifest.repos.spec as { url: string }), url: `file://${specUp2}` };
			writeFileSync(manifestPath, JSON.stringify(manifest));
			const synced = yield* manager.sync(host);
			expect(synced.urlSynced).toEqual(["spec"]);
			// Control: `.gitmodules` really was rewritten, so identity below means something.
			expect(readFileSync(join(host, ".gitmodules"), "utf8")).toContain(`file://${specUp2}`);
			expect(snapshot(host)).toEqual(before);

			yield* manager.pin(host, "spec", "1.0.0");
			expect(snapshot(host)).toEqual(before);

			yield* manager.rename(host, "spec", "spec2");
			expect(readFileSync(join(host, ".gitmodules"), "utf8")).toContain(".repos/spec2");
			expect(snapshot(host)).toEqual(before);

			yield* manager.restore(host, ["spec2"]);
			expect(snapshot(host)).toEqual(before);
			// Never mentioned by the drift report. (A rename legitimately leaves a
			// `localRegistrationDivergence` for the vendored entry, so the report is
			// filtered to the outsider rather than expected empty.)
			const drifts = (yield* drift.check(host)).drifts;
			expect(drifts.filter((item) => JSON.stringify(item).includes("shared"))).toEqual([]);
			expect(drifts.some((item) => item.kind === "orphanGitmodulesEntry")).toBe(false);

			// `remove` rewrites `.gitmodules` too (drops the vendored section).
			yield* manager.remove(host, "spec2");
			expect(readFileSync(join(host, ".gitmodules"), "utf8")).not.toContain(".repos/spec2");
			expect(snapshot(host)).toEqual(before);

			// The outsider was never locked read-only.
			expect(before.fileMode & 0o200).not.toBe(0);
		}).pipe(Effect.provide(fullLayer)),
	);

	it.effect("status and the lockdown bracket never list or lock the outsider; drift stays clean throughout", () =>
		Effect.gen(function* () {
			const { host, specUp } = makeHostWithOutsider();
			const manager = yield* ReposManager;
			const drift = yield* ReposDrift;
			yield* manager.add(host, { url: `file://${specUp}`, ref: "1.0.0", purpose: "spec", name: "spec" });

			const report = yield* manager.status(host);
			expect(report.repos.map((entry) => entry.name)).toEqual(["spec"]);
			const driftReport = yield* drift.check(host);
			expect(driftReport.drifts).toEqual([]);
			expect(driftReport.clean).toBe(true);
			// `update = none` is written for vendored paths only.
			expect(git(host, "config", "--local", "--get-regexp", "^submodule\\..*\\.update$")).not.toContain(OUTSIDER_PATH);
			expect(existsSync(join(host, OUTSIDER_PATH, "README.md"))).toBe(true);
		}).pipe(Effect.provide(fullLayer)),
	);

	it.effect("explicit requests to act on the outsider are refused with a typed error and change nothing", () =>
		Effect.gen(function* () {
			const { host, specUp } = makeHostWithOutsider();
			const manager = yield* ReposManager;
			yield* manager.add(host, { url: `file://${specUp}`, ref: "1.0.0", purpose: "spec", name: "spec" });
			const before = snapshot(host);
			const manifestBefore = readFileSync(join(host, ".repos", "config.json"), "utf8");
			const localConfigBefore = git(host, "config", "--local", "--list");

			const tags = <A, E extends { readonly _tag: string }>(effect: Effect.Effect<A, E>) =>
				Effect.flip(effect).pipe(Effect.map((error) => error._tag));

			for (const target of ["shared", OUTSIDER_PATH, `../${OUTSIDER_PATH}`]) {
				expect(yield* tags(manager.remove(host, target))).toBe("RepoNotFoundError");
				expect(yield* tags(manager.restore(host, [target]))).toBe("RepoNotFoundError");
				expect(yield* tags(manager.pin(host, target, "1.0.0"))).toBe("RepoNotFoundError");
				expect(yield* tags(manager.note(host, target, { op: "add", note: "x" }))).toBe("RepoNotFoundError");
				expect(yield* tags(manager.rename(host, target, "elsewhere"))).toMatch(
					/^(RepoNotFoundError|ReposConfigError)$/,
				);
			}
			// Naming the outsider as the rename TARGET or an add NAME is refused by the name rule.
			expect(yield* tags(manager.rename(host, "spec", OUTSIDER_PATH))).toBe("ReposConfigError");
			expect(
				yield* tags(
					manager.add(host, { url: "file:///nowhere", ref: "1.0.0", purpose: "x", name: `../${OUTSIDER_PATH}` }),
				),
			).toBe("ReposConfigError");

			// deregister: bare name, path form, a traversal that textually starts with `.repos/`.
			for (const section of ["shared", OUTSIDER_PATH, `.repos/../${OUTSIDER_PATH}`, ".repos/", ".repos/a/../.."]) {
				const error = yield* Effect.flip(manager.deregister(host, section));
				expect(error).toMatchObject({ _tag: "ReposConfigError", kind: "invalid" });
				expect(String(error.message)).toContain("not a .repos/ registration");
			}

			expect(snapshot(host)).toEqual(before);
			expect(readFileSync(join(host, ".repos", "config.json"), "utf8")).toBe(manifestBefore);
			expect(git(host, "config", "--local", "--list")).toBe(localConfigBefore);
		}).pipe(Effect.provide(fullLayer)),
	);

	it.effect("deregister keeps the outsider's REGISTRATION: a registered outsider is refused, never cleared", () =>
		Effect.gen(function* () {
			const { host } = makeHostWithOutsider();
			// `git submodule init` writes the registration into local config, as a real
			// okfit checkout carries.
			git(host, "submodule", "init", OUTSIDER_PATH);
			const registered = git(host, "config", "--local", "--get", `submodule.${OUTSIDER_PATH}.url`).trim();
			const manager = yield* ReposManager;

			const error = yield* Effect.flip(manager.deregister(host, OUTSIDER_PATH));
			expect(error).toMatchObject({ _tag: "ReposConfigError", kind: "invalid" });
			expect(git(host, "config", "--local", "--get", `submodule.${OUTSIDER_PATH}.url`).trim()).toBe(registered);
		}).pipe(Effect.provide(fullLayer)),
	);
});

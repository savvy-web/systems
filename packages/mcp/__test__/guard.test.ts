/**
 * The omitted-`cwd` guard, end to end through the real `ServerLayer` under
 * `McpHarness`: a server whose project directory is not a workspace (GitHub
 * Copilot starts it in the plugin root) must tell the caller to pass `cwd`,
 * an explicit `cwd` keeps today's behaviour, and `biome_check`, the one tool
 * that needs no workspace, is exempt from the omitted-`cwd` error but follows
 * an explicit `cwd` into a workspace when the server is outside one.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assert, describe, it } from "@effect/vitest";
import type { JsonRpcMessage } from "@effected/mcp-kit/testing";
import { Effect } from "effect";

import { cwdRequired } from "../src/guard.js";
import { makeSilkRuntimeLayer } from "../src/runtime.js";
import { ServerLayer } from "../src/server.js";
import { fixtureWorkspace } from "./utils/fixture.js";
import type { CallToolResult } from "./utils/harness.js";
import { makeHarness } from "./utils/harness.js";

/** A real tmpdir with no workspace manifest at or above it, removed when the scope closes. */
const bareDir = Effect.acquireRelease(
	Effect.sync(() => mkdtempSync(join(tmpdir(), "mcp-bare-"))),
	(dir) => Effect.sync(() => rmSync(dir, { recursive: true, force: true })),
);

const asResult = (response: JsonRpcMessage): CallToolResult => {
	assert.strictEqual(response.error, undefined, `expected a tools/call result, got ${JSON.stringify(response)}`);
	return response.result as CallToolResult;
};

const textOf = (result: CallToolResult): string => result.content[0]?.text ?? "";

/** Every workspace-bound tool, each with the smallest valid arguments. */
const WORKSPACE_BOUND: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
	["workspace_info", {}],
	["turbo_inspect", { mode: "cache" }],
	["changeset_inspect", { mode: "config" }],
	["changeset_validate", {}],
	["changeset_deps_detect", {}],
	["changeset_preview", {}],
	["changeset_deps_regen", {}],
	["repos_inspect", { mode: "status" }],
	["repos_manage", { action: "sync" }],
];

describe("omitted cwd outside a workspace", () => {
	it.effect("the error says no workspace was found in the directory and that cwd must be passed", () =>
		Effect.gen(function* () {
			const dir = yield* bareDir;
			const harness = yield* makeHarness(dir);
			yield* harness.initialize;
			const result = asResult(yield* harness.callTool("workspace_info", {}));
			assert.strictEqual(result.isError, true);
			assert.strictEqual(result.structuredContent, undefined);
			const text = textOf(result);
			assert.ok(text.includes(`The server could not find a workspace in "${dir}"`), text);
			assert.ok(text.includes("The caller must pass cwd set to the project root."), text);
			assert.ok(text.includes("Call the tool again with cwd set to the project root"), text);
		}).pipe(Effect.scoped),
	);

	for (const [name, args] of WORKSPACE_BOUND) {
		it.effect(`${name} fails with the cwd-required message`, () =>
			Effect.gen(function* () {
				const dir = yield* bareDir;
				const harness = yield* makeHarness(dir);
				yield* harness.initialize;
				const result = asResult(yield* harness.callTool(name, args));
				assert.strictEqual(result.isError, true, JSON.stringify(result));
				assert.ok(textOf(result).includes("The caller must pass cwd set to the project root."), textOf(result));
			}).pipe(Effect.scoped),
		);
	}

	it.effect("biome_check is exempt: it needs no workspace, so the guard never answers for it", () =>
		Effect.gen(function* () {
			const dir = yield* bareDir;
			const harness = yield* makeHarness(dir);
			yield* harness.initialize;
			const result = asResult(yield* harness.callTool("biome_check", {}));
			assert.notOk(textOf(result).includes("The caller must pass cwd"), textOf(result));
		}).pipe(Effect.scoped),
	);
});

describe("explicit cwd", () => {
	it.effect("an explicit cwd inside the server's workspace works and is never checked by the guard", () =>
		Effect.gen(function* () {
			const workspace = yield* fixtureWorkspace();
			const harness = yield* makeHarness(workspace);
			yield* harness.initialize;
			const sub = join(workspace, "packages", "foo");
			const result = asResult(yield* harness.callTool("workspace_info", { cwd: sub }));
			assert.notOk(result.isError, JSON.stringify(result));
			assert.strictEqual((result.structuredContent as { readonly root: string }).root, workspace);
		}).pipe(Effect.scoped),
	);

	it.effect("an explicit cwd outside a workspace keeps the tool's own not-found error, not the guard's", () =>
		Effect.gen(function* () {
			const bare = yield* bareDir;
			const harness = yield* makeHarness(bare);
			yield* harness.initialize;
			const result = asResult(yield* harness.callTool("workspace_info", { cwd: bare }));
			assert.strictEqual(result.isError, true);
			const text = textOf(result);
			assert.ok(text.includes(`No workspace root was found walking up from "${bare}"`), text);
			assert.notOk(text.includes("The caller must pass cwd"), text);
		}).pipe(Effect.scoped),
	);

	it.effect("an omitted cwd inside a workspace is untouched", () =>
		Effect.gen(function* () {
			const workspace = yield* fixtureWorkspace();
			const harness = yield* makeHarness(workspace);
			yield* harness.initialize;
			const result = asResult(yield* harness.callTool("workspace_info", {}));
			assert.notOk(result.isError, JSON.stringify(result));
		}).pipe(Effect.scoped),
	);
});

/** A server layer whose per-root runtime builds are recorded. */
const countingServer = (dir: string) => {
	const roots: string[] = [];
	const serverLayer = ServerLayer(dir, {
		makeRuntime: (root) => {
			roots.push(root);
			return makeSilkRuntimeLayer(root);
		},
	});
	return { roots, serverLayer };
};

describe("explicit cwd selects the workspace", () => {
	it.effect("workspace_info with an explicit cwd works when the server started outside any workspace", () =>
		Effect.gen(function* () {
			const bare = yield* bareDir;
			const workspace = yield* fixtureWorkspace();
			const harness = yield* makeHarness(bare);
			yield* harness.initialize;
			const result = asResult(yield* harness.callTool("workspace_info", { cwd: workspace }));
			assert.notOk(result.isError, JSON.stringify(result));
			const structured = result.structuredContent as { readonly root: string; readonly workspaceCount: number };
			assert.strictEqual(structured.root, workspace);
			assert.ok(structured.workspaceCount >= 1);
		}).pipe(Effect.scoped),
	);

	it.effect("every root-bound tool that can run on the fixture resolves the explicit workspace", () =>
		Effect.gen(function* () {
			const bare = yield* bareDir;
			const workspace = yield* fixtureWorkspace();
			mkdirSync(join(workspace, ".repos"), { recursive: true });
			writeFileSync(join(workspace, ".repos", "config.json"), JSON.stringify({ repos: {} }));
			mkdirSync(join(workspace, ".changeset"), { recursive: true });
			writeFileSync(join(workspace, ".changeset", "config.json"), JSON.stringify({ changelog: false }));
			const harness = yield* makeHarness(bare);
			yield* harness.initialize;
			for (const [name, args] of [
				["workspace_info", {}],
				["repos_inspect", { mode: "status" }],
				["changeset_inspect", { mode: "config" }],
				["changeset_validate", {}],
				["changeset_preview", {}],
				["changeset_deps_detect", {}],
			] as const) {
				const result = asResult(yield* harness.callTool(name, { ...args, cwd: workspace }));
				const text = textOf(result);
				assert.notOk(text.includes("The caller must pass cwd"), `${name}: ${text}`);
				assert.notOk(text.includes("No workspace root above"), `${name}: ${text}`);
				assert.notOk(text.includes("No workspace root was found"), `${name}: ${text}`);
			}
		}).pipe(Effect.scoped),
	);

	it.effect("two roots in one server build two runtimes; the same root twice reuses one", () =>
		Effect.gen(function* () {
			const bare = yield* bareDir;
			const first = yield* fixtureWorkspace();
			const second = yield* fixtureWorkspace();
			const { roots, serverLayer } = countingServer(bare);
			const harness = yield* makeHarness(bare, { serverLayer });
			yield* harness.initialize;
			for (const cwd of [first, first, second, first, second]) {
				const result = asResult(yield* harness.callTool("workspace_info", { cwd }));
				assert.notOk(result.isError, JSON.stringify(result));
			}
			assert.deepStrictEqual([...roots].sort(), [first, second].sort());
		}).pipe(Effect.scoped),
	);

	it.effect("biome_check with an explicit cwd runs in that workspace when the server started outside any", () =>
		Effect.gen(function* () {
			const bare = yield* bareDir;
			const workspace = yield* fixtureWorkspace();
			writeFileSync(join(workspace, "clean.ts"), "export const clean = 1;\n");
			const { roots, serverLayer } = countingServer(bare);
			const harness = yield* makeHarness(bare, { serverLayer });
			yield* harness.initialize;
			const result = asResult(yield* harness.callTool("biome_check", { cwd: workspace, paths: ["clean.ts"] }));
			const text = textOf(result);
			assert.notOk(text.includes("escapes the workspace root"), text);
			assert.deepStrictEqual(roots, [workspace]);
		}).pipe(Effect.scoped),
	);

	it.effect("biome_check still refuses a cwd outside the server's workspace when the server is in one", () =>
		Effect.gen(function* () {
			const home = yield* fixtureWorkspace();
			const other = yield* fixtureWorkspace();
			const { roots, serverLayer } = countingServer(home);
			const harness = yield* makeHarness(home, { serverLayer });
			yield* harness.initialize;
			const result = asResult(yield* harness.callTool("biome_check", { cwd: other }));
			assert.strictEqual(result.isError, true);
			assert.ok(textOf(result).includes("cwd escapes the workspace root"), textOf(result));
			assert.deepStrictEqual(roots, []);
		}).pipe(Effect.scoped),
	);

	it.effect("biome_check refuses an explicit cwd that is in no workspace on a server outside any", () =>
		Effect.gen(function* () {
			const bare = yield* bareDir;
			const elsewhere = yield* bareDir;
			const harness = yield* makeHarness(bare);
			yield* harness.initialize;
			const result = asResult(yield* harness.callTool("biome_check", { cwd: elsewhere }));
			assert.strictEqual(result.isError, true);
			assert.ok(textOf(result).includes("cwd escapes the workspace root"), textOf(result));
		}).pipe(Effect.scoped),
	);

	it.effect("the server's own workspace keeps the startup runtime: no per-root build", () =>
		Effect.gen(function* () {
			const workspace = yield* fixtureWorkspace();
			const { roots, serverLayer } = countingServer(workspace);
			const harness = yield* makeHarness(workspace, { serverLayer });
			yield* harness.initialize;
			asResult(yield* harness.callTool("workspace_info", {}));
			asResult(yield* harness.callTool("workspace_info", { cwd: join(workspace, "packages", "foo") }));
			assert.deepStrictEqual(roots, []);
		}).pipe(Effect.scoped),
	);
});

describe("cwdRequired", () => {
	it("is a WorkspaceNotFound carrying the project directory", () => {
		const error = cwdRequired("/plugin/root");
		assert.strictEqual(error._tag, "WorkspaceNotFound");
		assert.strictEqual(error.cwd, "/plugin/root");
	});
});

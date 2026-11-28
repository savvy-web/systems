/**
 * In-process round trips through the real `ServerLayer` under
 * `@effected/mcp-kit/testing`'s `McpHarness` (no child process): the initialize handshake, the served tool list, and
 * the dual channel a successful call produces — the JSON of the result in
 * `content[0].text`, the typed object in `structuredContent` — plus the two
 * failure renderings (a declared failure as `isError` text carrying its
 * remediation, and a parameter decode failure as a JSON-RPC error).
 */

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { assert, describe, it } from "@effect/vitest";
import type { JsonRpcMessage, McpHarness } from "@effected/mcp-kit/testing";
import { Lint } from "@savvy-web/silk-effects";
import { Effect } from "effect";
import { McpProtocol } from "effect/ai";
import { SERVER_INSTRUCTIONS } from "../src/server.js";
import { fixtureWorkspace } from "./utils/fixture.js";
import type { CallToolResult } from "./utils/harness.js";
import { makeHarness } from "./utils/harness.js";

const open = () =>
	Effect.gen(function* () {
		const dir = yield* fixtureWorkspace();
		const harness = yield* makeHarness(dir);
		const initialized = yield* harness.initialize;
		return { dir, harness, initialized };
	});

const FIXTURES = resolve(import.meta.dirname, "fixtures");

/**
 * The biome_check round trip runs Biome from a tmp workspace with no
 * node_modules, so it needs a binary resolvable the same way the handler
 * resolves it (`Lint.Biome.findBiome`: global first, then the package
 * manager). Skipped, with the reason in the name, when none is found so a
 * runner without a global biome does not go red.
 */
const biomeAvailable = Lint.Biome.findBiome() !== null;

const asResult = (response: JsonRpcMessage): CallToolResult => {
	assert.strictEqual(response.error, undefined, `expected a tools/call result, got ${JSON.stringify(response)}`);
	return response.result as CallToolResult;
};

describe("ServerLayer over McpHarness", () => {
	it.effect("answers initialize with the newest protocol and the server identity", () =>
		Effect.gen(function* () {
			const { initialized } = yield* open();
			const result = initialized.result as {
				readonly protocolVersion: string;
				readonly serverInfo: { readonly name: string; readonly version: string };
			};
			assert.strictEqual(result.protocolVersion, "2025-11-25");
			assert.strictEqual(result.serverInfo.name, "savvy-mcp");
			assert.strictEqual(result.serverInfo.version, "0.0.0");
		}).pipe(Effect.scoped),
	);

	it.effect("negotiates DOWN to the older listed protocol when a client offers it", () =>
		Effect.gen(function* () {
			const dir = yield* fixtureWorkspace();
			const harness = yield* makeHarness(dir);
			const response = yield* harness.initializeWith("2025-06-18");
			// The client frames prove what was offered: initialize at 2025-06-18, then the initialized notification.
			const sent = (yield* harness.sentSoFar) as ReadonlyArray<{
				readonly method?: string;
				readonly params?: { readonly protocolVersion?: string };
			}>;
			assert.deepStrictEqual(
				sent.map((frame) => frame.method),
				["initialize", "notifications/initialized"],
			);
			assert.strictEqual(sent[0]?.params?.protocolVersion, "2025-06-18");
			assert.strictEqual((response.result as { readonly protocolVersion: string }).protocolVersion, "2025-06-18");
		}).pipe(Effect.scoped),
	);

	it.effect("answers initialize with the registered instructions", () =>
		Effect.gen(function* () {
			const { initialized } = yield* open();
			const result = initialized.result as { readonly instructions?: string };
			assert.strictEqual(result.instructions, SERVER_INSTRUCTIONS);
			assert.ok(SERVER_INSTRUCTIONS.includes("workspace_info"), "instructions name the first tool to reach for");
		}).pipe(Effect.scoped),
	);

	it.effect("serves ten tools, each with an object-rooted input schema and its MCP annotations", () =>
		Effect.gen(function* () {
			const { harness } = yield* open();
			const tools = yield* harness.listTools;
			assert.strictEqual(tools.length, 10);
			for (const tool of tools) {
				assert.strictEqual(tool.inputSchema.type, "object", `${tool.name} inputSchema`);
				const annotations = (tool.annotations ?? {}) as Record<string, unknown>;
				assert.isBoolean(annotations.readOnlyHint, `${tool.name} readOnlyHint`);
				assert.isBoolean(annotations.idempotentHint, `${tool.name} idempotentHint`);
				assert.isBoolean(annotations.openWorldHint, `${tool.name} openWorldHint`);
				assert.isBoolean(annotations.destructiveHint, `${tool.name} destructiveHint`);
				// The framework lifts `Tool.Title` to the top-level `title` (McpServer.ts addTool).
				assert.ok(typeof tool.title === "string" && tool.title.length > 0, `${tool.name} title`);
			}
			const readOnly = tools.filter((tool) => tool.annotations?.readOnlyHint === true).map((tool) => tool.name);
			assert.strictEqual(readOnly.length, 7);
		}).pipe(Effect.scoped),
	);

	it.effect("serves an object-rooted outputSchema for every tool, the four union results included", () =>
		Effect.gen(function* () {
			const { harness } = yield* open();
			const tools = yield* harness.listTools;
			for (const tool of tools) {
				assert.strictEqual(tool.outputSchema?.type, "object", `${tool.name} outputSchema`);
			}
			for (const name of ["turbo_inspect", "changeset_inspect", "repos_inspect", "repos_manage"]) {
				const tool = tools.find((candidate) => candidate.name === name);
				assert.ok(Array.isArray(tool?.outputSchema?.anyOf), `${name} outputSchema keeps its anyOf`);
			}
		}).pipe(Effect.scoped),
	);

	it.effect("serves repos_manage's parameters as a strict oneOf keyed by action", () =>
		Effect.gen(function* () {
			const { harness } = yield* open();
			const tools = yield* harness.listTools;
			const inputSchema = tools.find((tool) => tool.name === "repos_manage")?.inputSchema as {
				readonly type: string;
				readonly oneOf: ReadonlyArray<{
					readonly additionalProperties?: boolean;
					readonly properties: { readonly action: { readonly const?: string; readonly enum?: ReadonlyArray<string> } };
				}>;
				readonly "x-discriminator": string;
			};
			assert.strictEqual(inputSchema.type, "object");
			assert.strictEqual(inputSchema["x-discriminator"], "action");
			assert.strictEqual(inputSchema.oneOf.length, 8);
			for (const member of inputSchema.oneOf) {
				assert.strictEqual(member.additionalProperties, false);
			}
		}).pipe(Effect.scoped),
	);

	it.effect("repos_manage rejects a missing field and a key its action does not take, before the handler runs", () =>
		Effect.gen(function* () {
			const { harness } = yield* open();
			const missing = asResult(yield* harness.callTool("repos_manage", { action: "pin", name: "foo" }));
			assert.strictEqual(missing.isError, true);
			const missingText = missing.content[0]?.text ?? "";
			assert.ok(missingText.includes("Invalid parameters for tool 'repos_manage'"), missingText);
			assert.ok(missingText.includes("ref"), missingText);
			const stray = asResult(yield* harness.callTool("repos_manage", { action: "sync", name: "foo" }));
			assert.strictEqual(stray.isError, true);
			const strayText = stray.content[0]?.text ?? "";
			assert.ok(strayText.includes('Expected no excess property\n  at ["name"]'), strayText);
			assert.ok(strayText.includes("Accepted params at the root: action, cwd."), strayText);
		}).pipe(Effect.scoped),
	);

	// Claude Code forwards only structuredContent to the model (systems#688), so
	// the text channel is the framework's own rendering: the same object as JSON.
	it.effect("workspace_info returns the typed object in structuredContent and the same object as JSON text", () =>
		Effect.gen(function* () {
			const { dir, harness } = yield* open();
			const result = asResult(yield* harness.callTool("workspace_info", {}));
			assert.notOk(result.isError);
			assert.strictEqual(result.content.length, 1);
			assert.strictEqual(result.content[0]?.type, "text");
			const structured = result.structuredContent as {
				readonly root: string;
				readonly workspaces: ReadonlyArray<unknown>;
			};
			assert.strictEqual(structured.root, dir);
			assert.ok(structured.workspaces.length >= 1);
			assert.deepStrictEqual(JSON.parse(result.content[0]?.text ?? ""), structured);
		}).pipe(Effect.scoped),
	);

	it.effect("a union-rooted tool renders the same way: repos_inspect text is its structuredContent as JSON", () =>
		Effect.gen(function* () {
			const { dir, harness } = yield* open();
			mkdirSync(join(dir, ".repos"), { recursive: true });
			writeFileSync(join(dir, ".repos", "config.json"), JSON.stringify({ repos: {} }));
			const result = asResult(yield* harness.callTool("repos_inspect", { mode: "status" }));
			assert.notOk(result.isError, JSON.stringify(result));
			assert.deepStrictEqual(JSON.parse(result.content[0]?.text ?? ""), result.structuredContent);
		}).pipe(Effect.scoped),
	);

	it.effect(
		"a declared typed failure reaches the wire as isError text carrying the remediation, no structuredContent",
		() =>
			Effect.gen(function* () {
				const { harness } = yield* open();
				// The tmpdir root itself has no workspace manifest, so the kit's root
				// walk fails with WorkspaceRootNotFoundError -> WorkspaceNotFound.
				const result = asResult(yield* harness.callTool("workspace_info", { cwd: "/" }));
				assert.strictEqual(result.isError, true);
				assert.strictEqual(result.structuredContent, undefined);
				const text = result.content[0]?.text ?? "";
				assert.ok(text.includes('No workspace root was found walking up from "/"'), text);
				assert.ok(text.includes("Try workspace_info."), text);
				// The failing call is logged — and with LogToStderr the log line must
				// not have reached the wire. The in-process harness has no LogToStderr
				// provision (main.ts owns it), so only stdout's integrity is asserted
				// here: every stdout line parsed as JSON-RPC or the harness would have died.
			}).pipe(Effect.scoped),
	);

	it.effect("a parameter decode failure is rendered as an isError result naming the bad field", () =>
		Effect.gen(function* () {
			// On 2025-11-25 and newer the runtime maps the port's InvalidParams to
			// an `isError` tool result, not a JSON-RPC error, so the model can see
			// it and self-correct (2025-06-18 gets -32602; see the matrix below).
			const { harness } = yield* open();
			const result = asResult(yield* harness.callTool("turbo_inspect", { mode: "bogus" }));
			assert.strictEqual(result.isError, true);
			const text = result.content[0]?.text ?? "";
			assert.ok(text.includes("Invalid parameters for tool 'turbo_inspect'"), text);
			assert.ok(text.includes('["mode"]'), text);
		}).pipe(Effect.scoped),
	);

	it.effect("changeset_validate on a missing dir is refused with the echoed directory", () =>
		Effect.gen(function* () {
			const { harness } = yield* open();
			const result = asResult(yield* harness.callTool("changeset_validate", { dir: "does-not-exist" }));
			assert.strictEqual(result.isError, true);
			const text = result.content[0]?.text ?? "";
			assert.ok(text.includes("does-not-exist"), text);
			assert.ok(text.includes("Pass dir as a path"), text);
		}).pipe(Effect.scoped),
	);
});

// The stateless 2026-07-28 revision (SEP-2575) the server lists FIRST: no
// initialize, no session; a client discovers the server with
// `server/discover` and every request carries its protocol in `_meta`.
// Claude Code only probes for it on stdio with MCP_PROTOCOL_NEGOTIATION=auto
// (verified 2026-09-19 on 2.1.278 by tee-ing the wire), so the stateful
// revisions below stay the everyday path for a default client; the tool
// envelope must hold on both, with one framework-owned exception noted in the
// matrix below.
describe("ServerLayer over the stateless 2026-07-28 revision", () => {
	it.effect("answers server/discover with the supported version, the identity and the instructions", () =>
		Effect.gen(function* () {
			const dir = yield* fixtureWorkspace();
			const harness = yield* makeHarness(dir, { protocol: McpProtocol.v2026_07_28 });
			const discovered = yield* harness.discover;
			assert.strictEqual(discovered.error, undefined, JSON.stringify(discovered));
			const result = discovered.result as {
				readonly supportedVersions: ReadonlyArray<string>;
				readonly instructions?: string;
				readonly resultType: string;
				readonly _meta: { readonly "io.modelcontextprotocol/serverInfo": { readonly name: string } };
			};
			// Discovery advertises every listed adapter, the stateless one first.
			assert.deepStrictEqual(result.supportedVersions, ["2026-07-28", "2025-11-25", "2025-06-18"]);
			assert.strictEqual(result.instructions, SERVER_INSTRUCTIONS);
			assert.strictEqual(result.resultType, "complete");
			assert.strictEqual(result._meta["io.modelcontextprotocol/serverInfo"].name, "savvy-mcp");
		}).pipe(Effect.scoped),
	);

	it.effect("lists the same ten tools with no handshake", () =>
		Effect.gen(function* () {
			const dir = yield* fixtureWorkspace();
			const harness = yield* makeHarness(dir, { protocol: McpProtocol.v2026_07_28 });
			const tools = yield* harness.listTools;
			assert.strictEqual(tools.length, 10);
		}).pipe(Effect.scoped),
	);
});

// One envelope, every revision: a success (structuredContent + its JSON) and a
// declared failure (isError text, no structuredContent) render identically
// whether the client discovered on 2026-07-28 or initialized on a stateful
// revision. Invalid params is the one exception, and it is the runtime's, not
// the port's: 2025-06-18 gets a JSON-RPC -32602 error, the newer revisions an
// isError result.
describe("tool envelope across protocol revisions", () => {
	const revisions: ReadonlyArray<{
		readonly label: string;
		readonly protocol: McpProtocol.ProtocolAdapter;
		readonly connect: (harness: McpHarness) => Effect.Effect<unknown, unknown>;
		/** Before 2025-11-25 the runtime surfaces a parameter failure as a JSON-RPC -32602 instead of an isError result. */
		readonly invalidParamsAsRpcError: boolean;
	}> = [
		{
			label: "2026-07-28",
			protocol: McpProtocol.v2026_07_28,
			connect: (harness) => harness.discover,
			invalidParamsAsRpcError: false,
		},
		{
			label: "2025-11-25",
			protocol: McpProtocol.v2025_11_25,
			connect: (harness) => harness.initialize,
			invalidParamsAsRpcError: false,
		},
		{
			label: "2025-06-18",
			protocol: McpProtocol.v2025_06_18,
			connect: (harness) => harness.initialize,
			invalidParamsAsRpcError: true,
		},
	];

	for (const revision of revisions) {
		it.effect(`${revision.label}: workspace_info success carries structuredContent and its JSON text`, () =>
			Effect.gen(function* () {
				const dir = yield* fixtureWorkspace();
				const harness = yield* makeHarness(dir, { protocol: revision.protocol });
				yield* revision.connect(harness);
				const result = asResult(yield* harness.callTool("workspace_info", {}));
				assert.notOk(result.isError, JSON.stringify(result));
				assert.deepStrictEqual(JSON.parse(result.content[0]?.text ?? ""), result.structuredContent);
				assert.strictEqual((result.structuredContent as { readonly root: string }).root, dir);
			}).pipe(Effect.scoped),
		);

		it.effect(`${revision.label}: a declared failure is isError text with no structuredContent`, () =>
			Effect.gen(function* () {
				const dir = yield* fixtureWorkspace();
				const harness = yield* makeHarness(dir, { protocol: revision.protocol });
				yield* revision.connect(harness);
				const result = asResult(yield* harness.callTool("workspace_info", { cwd: "/" }));
				assert.strictEqual(result.isError, true);
				assert.strictEqual(result.structuredContent, undefined);
				assert.ok((result.content[0]?.text ?? "").includes("Try workspace_info."), result.content[0]?.text);
			}).pipe(Effect.scoped),
		);

		it.effect(
			`${revision.label}: invalid params is ${revision.invalidParamsAsRpcError ? "a JSON-RPC -32602 error" : "an isError result"} naming the bad field`,
			() =>
				Effect.gen(function* () {
					const dir = yield* fixtureWorkspace();
					const harness = yield* makeHarness(dir, { protocol: revision.protocol });
					yield* revision.connect(harness);
					const outcome = yield* harness.callTool("turbo_inspect", { mode: "bogus" });
					if (revision.invalidParamsAsRpcError) {
						assert.notStrictEqual(outcome.error, undefined, JSON.stringify(outcome));
						const error = outcome.error as { readonly code: number; readonly message: string };
						assert.strictEqual(error.code, -32602);
						assert.ok(error.message.includes('["mode"]'), error.message);
					} else {
						const result = asResult(outcome);
						assert.strictEqual(result.isError, true);
						assert.ok((result.content[0]?.text ?? "").includes('["mode"]'), result.content[0]?.text);
					}
				}).pipe(Effect.scoped),
		);

		// repos_manage's union decode runs inside its handler (McpToolkit.unionHandler),
		// so its InvalidParams is the handler's own, not the framework's parameter
		// decode. Since effect 4.1.7 the runtime answers it exactly like a decode
		// failure: -32602 on 2025-06-18, an isError result on the newer revisions.
		it.effect(
			`${revision.label}: repos_manage's handler-raised invalid params is ${revision.invalidParamsAsRpcError ? "a JSON-RPC -32602 error" : "an isError result"}`,
			() =>
				Effect.gen(function* () {
					const dir = yield* fixtureWorkspace();
					const harness = yield* makeHarness(dir, { protocol: revision.protocol });
					yield* revision.connect(harness);
					const outcome = yield* harness.callTool("repos_manage", { action: "pin", name: "foo" });
					if (revision.invalidParamsAsRpcError) {
						assert.notStrictEqual(outcome.error, undefined, JSON.stringify(outcome));
						const error = outcome.error as { readonly code: number; readonly message: string };
						assert.strictEqual(error.code, -32602);
						assert.ok(error.message.includes("Invalid parameters for tool 'repos_manage'"), error.message);
					} else {
						const result = asResult(outcome);
						assert.strictEqual(result.isError, true);
						assert.ok(
							(result.content[0]?.text ?? "").includes("Invalid parameters for tool 'repos_manage'"),
							result.content[0]?.text,
						);
					}
				}).pipe(Effect.scoped),
		);
	}
});

// F5: one round trip per struct-rooted tool that serves an outputSchema and
// can run against the tmp fixture without git or a changesets config, so the
// hoisted schema and the encoded result are proven to agree under the
// framework's structuredContent validation (a mismatch is a
// ToolResultProjectionError, i.e. an isError result). workspace_info is
// covered above; changeset_deps_detect / changeset_deps_regen need a git
// merge-base and changeset_preview a changesets config, so they are exercised
// by their handler suites instead.
describe("ServerLayer struct-rooted results round-trip under structuredContent validation", () => {
	it.effect("changeset_validate: clean fixture -> ok=true with the served shape", () =>
		Effect.gen(function* () {
			const { dir, harness } = yield* open();
			cpSync(join(FIXTURES, "changeset-valid"), join(dir, ".changeset"), { recursive: true });
			const result = asResult(yield* harness.callTool("changeset_validate", {}));
			assert.notOk(result.isError, JSON.stringify(result));
			const structured = result.structuredContent as {
				readonly dir: string;
				readonly ok: boolean;
				readonly errorCount: number;
				readonly messages: ReadonlyArray<unknown>;
			};
			assert.strictEqual(structured.dir, join(dir, ".changeset"));
			assert.strictEqual(structured.ok, true);
			assert.strictEqual(structured.errorCount, 0);
			assert.deepStrictEqual(structured.messages, []);
			assert.deepStrictEqual(JSON.parse(result.content[0]?.text ?? ""), result.structuredContent);
		}).pipe(Effect.scoped),
	);

	it.effect("changeset_validate: a front matter package outside the workspace -> changeset-known-package", () =>
		Effect.gen(function* () {
			const { dir, harness } = yield* open();
			mkdirSync(join(dir, ".changeset"));
			writeFileSync(
				join(dir, ".changeset", "stray-name.md"),
				'---\n"@scope/missing": patch\n---\n\n## Bug Fixes\n\n- Fixed it\n',
			);
			const result = asResult(yield* harness.callTool("changeset_validate", {}));
			assert.notOk(result.isError, JSON.stringify(result));
			const structured = result.structuredContent as {
				readonly ok: boolean;
				readonly messages: ReadonlyArray<{ readonly rule: string; readonly line: number }>;
			};
			assert.strictEqual(structured.ok, false);
			assert.deepStrictEqual(
				structured.messages.map((m) => [m.rule, m.line]),
				[["changeset-known-package", 2]],
			);
		}).pipe(Effect.scoped),
	);

	it.effect("changeset_validate: invalid fixture -> typed diagnostics in structuredContent", () =>
		Effect.gen(function* () {
			const { dir, harness } = yield* open();
			cpSync(join(FIXTURES, "changeset-invalid"), join(dir, ".changeset"), { recursive: true });
			const result = asResult(yield* harness.callTool("changeset_validate", {}));
			assert.notOk(result.isError, JSON.stringify(result));
			const structured = result.structuredContent as {
				readonly ok: boolean;
				readonly errorCount: number;
				readonly messages: ReadonlyArray<{ readonly rule: string; readonly file: string }>;
			};
			assert.strictEqual(structured.ok, false);
			assert.ok(structured.errorCount > 0);
			assert.ok(typeof structured.messages[0]?.rule === "string");
			assert.deepStrictEqual(JSON.parse(result.content[0]?.text ?? ""), result.structuredContent);
		}).pipe(Effect.scoped),
	);

	it.effect.skipIf(!biomeAvailable)(
		"biome_check: a clean file -> zero diagnostics with the served shape (skipped when no Biome binary is resolvable)",
		() =>
			Effect.gen(function* () {
				const { dir, harness } = yield* open();
				writeFileSync(join(dir, "clean.ts"), "export const clean = 1;\n");
				const result = asResult(yield* harness.callTool("biome_check", { paths: ["clean.ts"] }));
				assert.notOk(result.isError, JSON.stringify(result));
				const structured = result.structuredContent as {
					readonly summary: { readonly errors: number; readonly warnings: number };
					readonly diagnostics: ReadonlyArray<unknown>;
					readonly wrote: boolean;
					readonly guidance: string;
				};
				assert.strictEqual(structured.summary.errors, 0);
				assert.deepStrictEqual(structured.diagnostics, []);
				assert.strictEqual(structured.wrote, false);
				assert.ok(structured.guidance.length > 0);
				assert.deepStrictEqual(JSON.parse(result.content[0]?.text ?? ""), result.structuredContent);
			}).pipe(Effect.scoped),
	);
});

#!/usr/bin/env node
// stamp-mcp-version.mjs — write @savvy-web/mcp's version into bin/start-mcp.sh.
//
// The launcher's fallback (no project-local savvy-mcp bin, which is every
// Copilot session: its MCP servers start at the plugin root) runs the package
// through the project's runner or `npx --yes`. Unpinned, that is whatever the
// registry serves that day. Pinned, it is the release this plugin build was
// made against: packages/mcp/package.json in this repository, which changesets
// keeps at the last released version.
//
// `pnpm run build` runs this before `pluginfinity build`, so every plugin
// build re-stamps the launcher, and `pnpm run build:check` runs it with
// `--check` first, so a launcher that is behind fails the check. The version
// is never typed by hand. `--check` writes nothing and
// exits 1 when the stamp is stale.
//
// Usage: node scripts/stamp-mcp-version.mjs [--check]

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pluginRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const launcher = join(pluginRoot, "bin", "start-mcp.sh");
const manifest = join(pluginRoot, "..", "packages", "mcp", "package.json");

const { name, version } = JSON.parse(readFileSync(manifest, "utf8"));
if (name !== "@savvy-web/mcp" || typeof version !== "string" || !/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) {
	console.error(`stamp-mcp-version: ${manifest} does not hold a plain @savvy-web/mcp version`);
	process.exit(1);
}

const LINE = /^SAVVY_MCP_VERSION="[^"]*"$/m;
const source = readFileSync(launcher, "utf8");
if (!LINE.test(source)) {
	console.error(`stamp-mcp-version: ${launcher} has no SAVVY_MCP_VERSION="..." line`);
	process.exit(1);
}
const stamped = source.replace(LINE, `SAVVY_MCP_VERSION="${version}"`);

if (process.argv.includes("--check")) {
	if (stamped !== source) {
		console.error(`stamp-mcp-version: bin/start-mcp.sh is not stamped with ${version}; run pnpm run build`);
		process.exit(1);
	}
	process.exit(0);
}
if (stamped !== source) writeFileSync(launcher, stamped);

import { defineConfig } from "pluginfinity";

/**
 * The silk plugin, built for Claude Code and GitHub Copilot from one source.
 *
 * The plugin name, the `savvy-mcp` MCP server key and the `biome` LSP key are
 * load-bearing: Claude Code names this plugin's MCP tools
 * `mcp__plugin_silk_savvy-mcp__<tool>`, and skills, agents and hooks spell
 * them that way.
 */
/**
 * The GitKraken and GitHub MCP servers, as the user configured them
 * (`mcp__gitkraken__*`, `mcp__github-<scope>__*`) or as a plugin installed them
 * (`mcp__plugin_<plugin>_gitkraken__*`). Three hooks share it, and
 * `silk_mcp_split` in hooks/lib/silk/hook-env.sh is the script-side filter it
 * must stay a superset of.
 */
const MCP_GIT_HOSTS = "mcp__(plugin_.+_)?(gk|gitkraken|GitKraken)__.*|mcp__(plugin_.+_)?github(-[^_].*)?__.*";

interface ToolHook {
	matcher: string;
	script: string;
	timeout: number;
	failClosed?: true;
}

/** One `if` entry: a Claude Code permission rule, and the one tool it names when the hook covers several. */
interface Prefilter {
	if: string;
	matcher?: string;
}

/** A hook on a tool event, with the `if` rules Claude Code prefilters it with. No `prefilters`: it runs on every matcher hit. */
interface ToolHookSpec {
	hook: ToolHook;
	prefilters?: ReadonlyArray<Prefilter>;
}

/** One rule per tool: an `if` names its tool, so a hook on several tools needs an entry for each. */
const pathRule = (tools: ReadonlyArray<string>, glob: string): Prefilter[] =>
	tools.map((tool) => ({ matcher: tool, if: `${tool}(${glob})` }));

const bashRules = (...patterns: string[]): Prefilter[] => patterns.map((pattern) => ({ if: `Bash(${pattern})` }));

/** Claude Code: one entry per `if` rule. */
const prefiltered = (specs: ReadonlyArray<ToolHookSpec>) =>
	specs.flatMap(({ hook, prefilters }) =>
		prefilters === undefined ? [hook] : prefilters.map((rule) => ({ ...hook, ...rule })),
	);

/** Copilot: one entry per hook, as written. It has no `if`, so an entry per rule would run the script once per rule. */
const unfiltered = (specs: ReadonlyArray<ToolHookSpec>) => specs.map(({ hook }) => hook);

// `if` is Claude Code's prefilter: no process starts for a tool call the rule
// does not match. The rule followed here:
//
// - A hook gets `if` rules only when they are a SUPERSET of the script's own
//   filter, and the script keeps that filter. A host that ignores `if`
//   (Copilot, an older Claude Code) then costs a process and changes nothing.
// - Claude Code tests a Bash rule against each parsed command's words. Text in
//   a redirect target, a heredoc body or a `VAR=value` prefix is not there
//   (read from Claude Code 2.1.333, which also showed that `*` in a Bash rule
//   crosses spaces and that runs of blanks compare as one space). A hook that
//   reads the raw command string cannot be prefiltered when it acts on those.
// - A `failClosed` guard takes none. All four Bash guards read the raw string:
//   `> .repos/x`, `> .env` and `bash <<EOF … git push … EOF` are denied today
//   and would start no process behind any rule. The file and MCP guards take
//   none either: a guard must not depend on a filter Claude Code documents as
//   best effort. fail-closed-guards.bats pins that.
// - Both commit-bash.sh hooks act only on `git commit`, `gh pr create|edit`
//   and commit.sh, in any segment of the command, and approve nothing, so they
//   share one rule set (hooks/lib/silk/is-commit-related.sh is the filter).
// - A path rule is rooted at `/` (`//**/…`), so it also matches a file in
//   another worktree; a bare glob is read against the session's directory.
// - A command or path that matches two of a script's rules starts the script
//   twice, because Claude Code's handler dedupe keys on the `if`. A script
//   under several rules is therefore safe to run twice: both commit-bash.sh
//   hooks claim the tool call with silk_claim_call,
//   biome-prefer-mcp.sh makes its once-per-session marker exclusively, and
//   the rest only allow or validate.
//
// Hook processes per tool call on Claude Code, before and after: a plain Bash
// call 7 to 4 (the four guards), an Edit 4 to 2 (the two
// guards), a Read 2 to 1, a GitKraken or GitHub MCP call 3 to 3. Copilot is
// unchanged. __test__/hook-prefilters.bats pins the rules and these counts.
const PRE_TOOL_USE: ReadonlyArray<ToolHookSpec> = [
	{
		hook: { matcher: "Bash", script: "hooks/pre-tool-use/commit-bash.sh", timeout: 15 },
		prefilters: bashRules("*commit*", "*gh pr *"),
	},
	{
		// Acts on `pnpm|npm|yarn|bun|turbo [run] <script>`; `*npm*` covers pnpm.
		// A script named only inside a heredoc body is no longer reminded about.
		hook: { matcher: "Bash", script: "hooks/pre-tool-use/biome-prefer-mcp.sh", timeout: 5 },
		prefilters: bashRules("*npm*", "*yarn*", "*bun*", "*turbo*"),
	},
	{ hook: { matcher: "Bash", script: "hooks/pre-tool-use/biome-direct-deny.sh", timeout: 5, failClosed: true } },
	{ hook: { matcher: "Bash", script: "hooks/pre-tool-use/repos-bash-guard.sh", timeout: 5, failClosed: true } },
	{ hook: { matcher: MCP_GIT_HOSTS, script: "hooks/pre-tool-use/commit-mcp.sh", timeout: 5 } },
	{ hook: { matcher: MCP_GIT_HOSTS, script: "hooks/pre-tool-use/repos-mcp-guard.sh", timeout: 5, failClosed: true } },
	{
		// Allows `<project>/.claude/cache/**` and nothing else.
		hook: { matcher: "Read|Write|Edit", script: "hooks/pre-tool-use/commit-fs.sh", timeout: 5 },
		prefilters: pathRule(["Read", "Write", "Edit"], "//**/.claude/cache/**"),
	},
	{ hook: { matcher: "Bash", script: "hooks/pre-tool-use/dogfood-guard.sh", timeout: 5, failClosed: true } },
	{ hook: { matcher: MCP_GIT_HOSTS, script: "hooks/pre-tool-use/dogfood-guard.sh", timeout: 5, failClosed: true } },
	{
		hook: {
			matcher: "Write|Edit|NotebookEdit",
			script: "hooks/pre-tool-use/repos-fs-guard.sh",
			timeout: 5,
			failClosed: true,
		},
	},
	{
		hook: {
			matcher: "Read|Write|Edit|MultiEdit|NotebookEdit|Grep",
			script: "hooks/pre-tool-use/env-file-guard.sh",
			timeout: 5,
			failClosed: true,
		},
	},
	{ hook: { matcher: "Bash", script: "hooks/pre-tool-use/env-file-guard.sh", timeout: 5, failClosed: true } },
];

const POST_TOOL_USE: ReadonlyArray<ToolHookSpec> = [
	{
		// Validates `.changeset/<name>.md`; the script's own test is `\.changeset/[^/]+\.md$`.
		hook: { matcher: "Write|Edit", script: "hooks/post-tool-use/changeset-validate-changeset.sh", timeout: 15 },
		prefilters: pathRule(["Write", "Edit"], "//**/*.changeset/*.md"),
	},
	{
		// Accepts `git commit`, `gh pr create|edit` and `bash …/commit.sh` in any
		// segment, behind `env` or `VAR=…` (hooks/lib/silk/is-commit-related.sh).
		hook: { matcher: "Bash", script: "hooks/post-tool-use/commit-bash.sh", timeout: 15 },
		prefilters: bashRules("*commit*", "*gh pr *"),
	},
];

export default defineConfig({
	name: "silk",
	description:
		"Companion plugin for @savvy-web/silk — changeset, commit, lint, and Turborepo conventions, skills, and agents for the Silk Suite",
	author: { name: "C. Spencer Beggs", email: "spencer@savvyweb.systems", url: "https://savvyweb.systems" },
	homepage: "https://github.com/savvy-web/systems",
	repository: "https://github.com/savvy-web/systems.git",
	license: "MIT",
	keywords: ["silk-suite", "changesets", "commitlint", "lint-staged", "biome", "code-quality", "turborepo"],
	scripts: { invoke: "bash" },
	// Session variables, resolved once per SessionStart by the generated runner
	// (lib/pluginfinity/env-run.sh) and applied before every hook body. The
	// defaults are empty so each reader's detect-when-empty fallback still runs.
	// SILK_PROJECT_DIR is deliberately NOT declared: every declared name is
	// appended to CLAUDE_ENV_FILE, which would leak the session-start tree
	// into every worktree subagent (resolve-cli-project-dir.sh rule 2).
	// SILK_REPOS_SYNC_TIMEOUT stays ambient-only.
	env: {
		prefix: "SILK",
		vars: {
			SILK_PACKAGE_MANAGER: {
				default: "",
				description: "The project's package manager (pnpm, yarn, bun or npm), detected by scripts/env-setup.sh",
			},
			SILK_SKIP_CHANGESET_NUDGE: {
				default: "",
				description: "Set to 1, true, yes or on to silence the Stop-time missing-changeset note",
			},
		},
		setup: "scripts/env-setup.sh",
	},
	hooks: {
		SessionStart: [
			// One injection: the every-source block, plus the code-quality contract
			// and the commit CLI side-effect on a fresh session (source startup/new).
			{ script: "hooks/session-start/orientation.sh", timeout: 10 },
			{ script: "hooks/session-start/repos-orientation.sh", timeout: 10 },
		],
		// Tool-event hooks and their `if` rules are declared above (PRE_TOOL_USE,
		// POST_TOOL_USE). `copilot.hooks` below gives Copilot the same hooks unsplit.
		PreToolUse: prefiltered(PRE_TOOL_USE),
		PostToolUse: prefiltered(POST_TOOL_USE),
		Stop: [{ script: "hooks/stop/changeset-nudge.sh", timeout: 5 }],
	},
	mcpServers: {
		// biome-ignore lint/suspicious/noTemplateCurlyInString: pluginfinity placeholder
		"savvy-mcp": { command: "sh", args: ["${PLUGIN_ROOT}/bin/start-mcp.sh"] },
	},
	lspServers: {
		biome: {
			command: "sh",
			// biome-ignore lint/suspicious/noTemplateCurlyInString: pluginfinity placeholder
			args: ["${PLUGIN_ROOT}/bin/biome-lsp.sh"],
			extensionToLanguage: {
				".cjs": "javascript",
				".css": "css",
				".cts": "typescript",
				".gql": "graphql",
				".graphql": "graphql",
				".js": "javascript",
				".json": "json",
				".jsonc": "jsonc",
				".jsx": "javascriptreact",
				".mjs": "javascript",
				".mts": "typescript",
				".ts": "typescript",
				".tsx": "typescriptreact",
			},
		},
	},
	// Background monitors. Claude Code gets monitors/monitors.json; Copilot has
	// no monitors (one monitor-omitted note each). They are node scripts, so they
	// are command entries; ${PLUGIN_ROOT} becomes ${CLAUDE_PLUGIN_ROOT}.
	monitors: {
		"dogfood-mail": {
			description:
				"Surfaces incoming .claude/dogfood/ mail and journal turn-flips (ball changes) as they land, filesystem-only",
			// biome-ignore lint/suspicious/noTemplateCurlyInString: pluginfinity placeholder
			command: 'node "${PLUGIN_ROOT}/monitors/dogfood-mail.mjs"',
		},
		"gitmodules-drift": {
			description:
				"Notifies when `savvy repos status --drift --json` reports drift after .gitmodules or .repos/config.json changes",
			// biome-ignore lint/suspicious/noTemplateCurlyInString: pluginfinity placeholder
			command: 'node "${PLUGIN_ROOT}/monitors/gitmodules-drift.mjs"',
		},
	},
	claude: true,
	// Copilot's hooks file has no `if`. Built from the base entries it would get
	// one entry per rule and run each prefiltered script once per rule on every
	// matcher hit, so these two events are listed for it unsplit.
	//
	// Two hooks would run there for nothing, so Copilot does not get them:
	// biome-prefer-mcp answers only with PreToolUse context, which Copilot
	// ignores, and the Stop changeset-nudge only with a systemMessage, which
	// Copilot also ignores (the hook-output-ignored build notes).
	copilot: {
		hooks: {
			PreToolUse: unfiltered(PRE_TOOL_USE).filter((hook) => hook.script !== "hooks/pre-tool-use/biome-prefer-mcp.sh"),
			PostToolUse: unfiltered(POST_TOOL_USE),
			Stop: [],
		},
	},
});

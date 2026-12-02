#!/usr/bin/env bash
set -euo pipefail
# SessionStart hook (no matcher: every source): the silk plugin's ONE
# session-start injection, a single <silk_capabilities> block.
#
# Merges what used to be two injections: this hook (on every start, resume
# and compact) and startup-only.sh (fresh sessions only). On every source the
# block carries what the plugin adds and the active guards. On a fresh session
# (source `startup`; Copilot says `new`) it also runs the `savvy commit hook
# session-start` side-effect and appends the code-quality contract, which an
# agent needs from its first edit and which a resume or compact already has.
#
# Contract: reads the SessionStart envelope on stdin; in a Silk workspace only
# (silk_is_workspace) emits additionalContext. It writes no session state: the
# SILK_* session variables are declared in pluginfinity.config.ts (`env`) and
# resolved by the generated runner. A malformed body is read as {} by the
# library, so it gets the every-source block and no startup part.
#
# Kept lean on purpose: the every-source part re-fires on every resume and
# compact. It lists no skills (the host's skill listing shows them) and no
# savvy-mcp tools, except as the Copilot cwd note: there a call without cwd
# inspects the wrong tree, so the note names every tool it applies to.

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

PROJECT_DIR=$(hook_project_dir)

# The plugin is enabled per user, not per project: say nothing in a project
# that does not use @savvy-web/silk.
if ! silk_is_workspace "$PROJECT_DIR"; then
	hook_noop
	exit 0
fi

FRESH=0
case "$(hook_input source 2>/dev/null || true)" in
	startup | new) FRESH=1 ;;
esac

# The host's spelling of the Biome MCP tool (savvy-mcp-biome_check on Copilot).
BIOME_CHECK=$(hook_tool_name mcp__plugin_silk_savvy-mcp__biome_check || printf 'mcp__plugin_silk_savvy-mcp__biome_check')

# The it2 pane block goes out only where the build ships the it2 skill
# (hook_has; Claude Code only), the terminal is iTerm2 (TERM_PROGRAM or the
# locale-derived LC_TERMINAL) and the it2 CLI is on PATH. `command -v` only:
# this hook fires on every resume and compact, and running it2 here risks its
# first-use authorization dialog or a hang.
#
# No apostrophes in any heredoc body here: bash before 4 (still /bin/bash on
# a stock macOS) misparses a heredoc nested in a command substitution when
# the body carries an odd number of them. __test__/bash32-syntax.bats parses
# every built script under /bin/bash.
TERMINAL_BLOCK=""
if hook_has skill it2 && { [ "${TERM_PROGRAM:-}" = "iTerm.app" ] || [ "${LC_TERMINAL:-}" = "iTerm2" ]; } \
	&& command -v it2 &>/dev/null; then
	terminal_body=$(cat <<'TERMINAL'
<terminal>
iTerm2 and the it2 CLI are available. Give each subagent you spawn its own
split pane with a badge, shaped to the window (the it2 skill has the rules).
Close a pane once its subagent shuts down or fails to launch, and check for
orphaned panes before you end a turn: the user should not have to.
</terminal>
TERMINAL
)
	# String concatenation keeps the blank-line padding a command
	# substitution would strip.
	TERMINAL_BLOCK=$'\n'"${terminal_body}"$'\n'
fi

# The monitors are named only where the build ships them (Claude Code).
MONITORS=""
if hook_has monitor dogfood-mail && hook_has monitor gitmodules-drift; then
	MONITORS=' Two monitors report to you: dogfood-mail (new dogfood mail and turn
changes) and gitmodules-drift (vendored-repo drift).'
fi

# Where savvy-mcp cannot learn the project (silk_mcp_needs_cwd: Copilot, whose
# MCP servers start at the plugin root with no roots and no project variable),
# every tool call must carry the project as `cwd`. Empty on Claude Code.
MCP_CWD_NOTE=""
if silk_mcp_needs_cwd; then
	MCP_PREFIX=$(hook_tool_prefix savvy-mcp || true)
	MCP_CWD_NOTE="

<mcp_cwd>
Pass cwd, the absolute path of the project root, to every savvy-mcp tool
(${MCP_PREFIX}workspace_info, turbo_inspect, biome_check, changeset_inspect,
changeset_validate, changeset_preview, changeset_deps_detect,
changeset_deps_regen, repos_inspect, repos_manage). On this host the server
starts in the plugin directory, so a call without cwd inspects the wrong tree.
</mcp_cwd>"
fi

STARTUP_BLOCK=""
if [ "$FRESH" -eq 1 ]; then
	# Side-effect: run savvy commit hook session-start from the project. On
	# failure, log the error and continue: a side-effect must never block the
	# session. Its stdout is discarded; this hook sends its own context.
	#
	# It runs behind an internal watchdog (SILK_COMMIT_SESSION_START_TIMEOUT,
	# default 5s, well under this hook's 10s timeout), so a slow CLI on a fresh
	# session can never make the harness kill the hook and lose the block below.
	# `set -m` gives the job its own process group, and `kill -- -<pgid>` takes
	# the runner's children with it, as in repos-orientation.sh.
	kill_group() {
		kill -- "-$1" 2>/dev/null || kill "$1" 2>/dev/null || true
	}
	set -m
	(
		hook_cd_project || true
		RUNNER=$(silk_cli_runner)
		err=$(mktemp -t silk-commit-session-start.XXXXXX)
		if ! $RUNNER savvy commit hook session-start </dev/null >/dev/null 2>"$err"; then
			hook_log "savvy commit hook session-start failed: $(tr '\n' ' ' <"$err")"
		fi
		rm -f "$err"
	) </dev/null >/dev/null 2>&1 &
	side_effect=$!
	(
		sleep "${SILK_COMMIT_SESSION_START_TIMEOUT:-5}"
		kill_group "$side_effect"
	) </dev/null >/dev/null 2>&1 &
	watchdog=$!
	set +m
	if ! wait "$side_effect" 2>/dev/null; then
		hook_log "savvy commit hook session-start did not finish within ${SILK_COMMIT_SESSION_START_TIMEOUT:-5}s"
	fi
	kill_group "$watchdog"
	wait "$watchdog" 2>/dev/null || true

	PM=$(detect_package_manager "$PROJECT_DIR")
	RUN=$(package_manager_exec "$PM")
	# Optional lines, each named only when the project has it: a consumer
	# repository may have no typecheck or lint:md script, and keeps its
	# lint-staged config wherever it likes.
	has_script() {
		[ -f "${PROJECT_DIR}/package.json" ] \
			&& jq -e --arg s "$1" '(.scripts // {}) | has($s)' "${PROJECT_DIR}/package.json" >/dev/null 2>&1
	}
	EXTRA_SCRIPTS=""
	if has_script lint:md; then
		EXTRA_SCRIPTS="${EXTRA_SCRIPTS}
     ${PM} run lint:md   /   ${PM} run lint:md:fix     (markdownlint-cli2)"
	fi
	if has_script typecheck; then
		EXTRA_SCRIPTS="${EXTRA_SCRIPTS}
     ${PM} run typecheck"
	fi
	LINT_STAGED_CONFIG="${PROJECT_DIR}/lib/configs/lint-staged.config.ts"
	if [ -f "$LINT_STAGED_CONFIG" ]; then
		EXTRA_SCRIPTS="${EXTRA_SCRIPTS}
     ${RUN} lint-staged --config \"${LINT_STAGED_CONFIG}\""
	fi

	STARTUP_BLOCK=$(cat <<STARTUP

<code_quality_lint_rules>
Pre-commit enforces these Biome and TypeScript rules. Apply them from the first
edit, so the commit does not fail on them.
Biome lint rules (all Error-level):
- useImportExtensions: relative imports carry an explicit extension — TS-family sources use their emitted form (.ts/.tsx -> .js, .mts -> .mjs, .cts -> .cjs); asset imports (.json, .css) keep their real extension
- useImportType: type-only imports use import type { Foo }, not import { type Foo }
- useNodejsImportProtocol: Node.js built-ins use the node: protocol (node:fs, node:path)
- noUnusedVariables: unused variables are an error (rest siblings excepted)
- noImportCycles: circular imports are an error
TypeScript strict flags (violations are compile errors):
- verbatimModuleSyntax: use import type for type-only imports
- exactOptionalPropertyTypes: optional properties cannot be explicitly set to undefined
</code_quality_lint_rules>

<pre_commit_pipeline>
Husky runs lint-staged with silk preset over STAGED files on every commit. It
AUTOFIXES most things and re-stages the result:
  package.json          sort-package-json, then biome check --write
  *.{js,ts,cjs,mjs,jsx,tsx,json,jsonc,d.cts,d.mts}
                        biome check --write — formats, applies safe fixes,
                        organizes imports
  *.{md,mdx}            markdownlint-cli2 --fix
  *.{yml,yaml}          savvy lint fmt yaml
  pnpm-workspace.yaml   savvy lint fmt pnpm-workspace
  *.sh                  chmod -x  <- STRIPS THE EXECUTABLE BIT
  *.{ts,cts,mts,tsx}    tsgo --noEmit (or tsc --noEmit) — BLOCKING, no autofix.
                        A type error fails the commit. Nothing else here will.
1. Do not hand-format: no hand-sorted imports, hand-wrapped lines, hand-ordered
   package.json keys or formatting pass "to be safe". The commit does it.
2. The exec-bit strip is intentional, not mode drift. A committed .sh file
   lands as 100644, and scripts are run as \`bash <script>\`; chmod +x one you
   need to run directly. Do not "fix" a 755-to-644 mode change, flag it in a
   review or open an issue about it (savvy-web/systems#289).
</pre_commit_pipeline>

<code_quality_formatting>
Applied for you at commit: tabs, line width 120, sorted imports and keys.
Markdown (markdownlint-cli2): code fences need a language (MD040), HTML is
limited to br, details, summary, img, sup and sub, and tables are compact.
</code_quality_formatting>

<running_tools>
Preference order when you need to check or fix code quality:
1. Biome LSP — automatic. Read the diagnostics you are handed after an edit.
2. ${BIOME_CHECK} — for anything wider than one file, and for every fix
   pass: paths[], mode:"check"|"lint", write:true (safe fixes), unsafe:true.
3. Bash — the three root scripts, through any package manager:
     ${PM} run lint   /   ${PM} run lint:fix   /   ${PM} run lint:fix:unsafe${EXTRA_SCRIPTS}
</running_tools>
STARTUP
)
fi

CONTEXT=$(cat <<CONTEXT
<silk_capabilities>
This is a Silk Suite workspace. The silk plugin adds the savvy-mcp server, the
changeset-manager and turborepo agents, skills and a Biome LSP. They encode
the package boundaries and conventions of this repo, so use the matching one
before you rebuild an answer from shell output or memory.${MONITORS} Dispatch
changeset-manager when implementation work ends and a changeset pass is due,
without waiting to be asked.${MCP_CWD_NOTE}

<biome>
The Biome LSP reports diagnostics on files you edit; ${BIOME_CHECK} covers
wider checks and every fix pass. A guard denies the direct Biome commands it
recognizes (bare or path-prefixed, package-manager exec, npx/bunx/dlx, xargs,
sh -c and wrappers): they skip the repo config and can corrupt the .repos/**
vendored submodules. In Bash use the root lint, lint:fix and lint:fix:unsafe
scripts.
</biome>

<subagents>
Shut down a subagent you spawned once it has reported and you will not retask
it, not at the end of the session: idle subagents clutter the session and cost
tokens.
</subagents>
${TERMINAL_BLOCK}
<active_hooks>
Hooks check commit messages (load the commit-create skill before composing,
not after a rejection), PR bodies (load the pr-body skill before you write
one: its format is the only standard, and earlier PRs are no template), writes
under .repos/** (use repos_manage or savvy repos instead), reads and writes of
.env, .envrc and .dev.vars files, pushes while dogfood file: links are in
place, and each .changeset/*.md you write. A deny explains itself. The
Stop-time missing-changeset note is for the user. Never work around a hook or
disable a check to get a commit through; if one blocks you, stop and tell the
user.
</active_hooks>${STARTUP_BLOCK}
</silk_capabilities>
CONTEXT
)

hook_context "$CONTEXT"

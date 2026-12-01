#!/usr/bin/env bash
set -euo pipefail

# SessionStart hook (no matcher — fires on all starts including resume/compact):
# inject the silk capability surface into every session.
#
# Merges: changeset-env-export.sh + mcp-orientation.sh. The env-export half is
# gone: the SILK_* session variables are declared in pluginfinity.config.ts
# (`env`) and resolved once per SessionStart by the generated runner
# (lib/pluginfinity/env-run.sh), which also writes them to CLAUDE_ENV_FILE on
# Claude Code. This hook no longer writes any session state.
#
# Contract: reads the SessionStart envelope on stdin and, in a Silk workspace
# only (silk_is_workspace), emits additionalContext with one
# <silk_capabilities> block: the savvy-mcp tool names and the rule to prefer
# them, when to dispatch the agents, the Biome division of labour, the
# subagent rules (model and effort, pruning) and the active guards. It lists no skills: the host's skill listing shows every
# description now that the listing fits its budget. Tool detail lives on each
# tool and in the server's own instructions, and edit-time conventions in
# startup-only.sh. The block re-fires on every resume and compact, so it stays
# small.

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

hook_require_input

# The plugin is enabled per user, not per project: say nothing in a project
# that does not use @savvy-web/silk.
if ! silk_is_workspace "$(hook_project_dir)"; then
	hook_noop
	exit 0
fi

# Two gates on the subagent text. The <subagents> block (the model-and-effort
# delegation default, then the pruning rule) sits in the CONTEXT body below and
# goes out whenever this hook prints at all: an idle subagent clutters the
# session and burns tokens on any host and any terminal.
# Only the pane half is gated, here, because it needs it2.
#
# it2 pane-orchestration gate (savvy-web/systems, 2026-07-21 design): env +
# `command -v it2` ONLY — no it2 subprocess here. This hook fires on every
# resume/compact, and invoking it2 risks its first-use iTerm2 API-authorization
# dialog or a hang. TERMINAL_BLOCK stays empty unless BOTH the terminal program
# is iTerm2 (TERM_PROGRAM or the locale-derived LC_TERMINAL) AND the it2 CLI is
# actually on PATH; either check failing means no block, no cost.
#
# The block points at the it2 skill, so it goes out only where the build ships
# that skill (hook_has; it2 is targets.copilot: false, so Claude Code only).
TERMINAL_BLOCK=""
if hook_has skill it2 && { [ "${TERM_PROGRAM:-}" = "iTerm.app" ] || [ "${LC_TERMINAL:-}" = "iTerm2" ]; } \
	&& command -v it2 &>/dev/null; then
	# No apostrophes in this body: bash <4 (still /bin/bash on a stock macOS
	# install) misparses a single-quote heredoc nested inside a command
	# substitution when the body carries an odd number of `'` characters,
	# swallowing the real terminator and failing the whole script with
	# "unexpected EOF while looking for matching `''" (verified locally against
	# /bin/bash 3.2.57). Contraction-free wording sidesteps the bug outright
	# instead of depending on an accidental even count.
	terminal_body=$(cat <<'TERMINAL'
<terminal>
You are in iTerm2 with it2 available: you can drive terminal panes and windows
directly, not just the shell you were spawned in. Proactively orchestrate for
subagents you spawn: split a pane per subagent, badge it with a session-id
prefix, and manage windows for the user, keeping the layout legible without
rearranging beyond what the work needs. Match split direction and grid shape
to the window geometry; see /silk:it2 for the rules.

You MUST keep the panes tidy yourself: never leave the user to close them.
Once a subagent has shut down, close its pane. A subagent that cannot
acknowledge a shutdown (it has no messaging tool), or whose launch failed,
still leaves a pane, and you close it. Before you end a turn, check that no
orphaned pane is left. /silk:it2 has the commands.
</terminal>
TERMINAL
)
	# Deliberate string concatenation (not command substitution) so the leading
	# and trailing blank-line padding survives — command substitution strips
	# trailing newlines, which would collapse the spacing around the block
	# inside the CONTEXT heredoc below.
	TERMINAL_BLOCK=$'\n'"${terminal_body}"$'\n'
fi

# Build-dependent wording. The MCP prefix is the host's own spelling of the
# savvy-mcp server (hook_tool_prefix: mcp__plugin_silk_savvy-mcp__ on Claude
# Code, savvy-mcp- on Copilot). The monitors and the it2 skill are named only
# where this build ships them (hook_has): Claude Code has both, Copilot neither.
MCP_PREFIX=$(hook_tool_prefix savvy-mcp || true)
MONITORS=""
if hook_has monitor dogfood-mail && hook_has monitor gitmodules-drift; then
	MONITORS='
Two background monitors report to you: dogfood-mail (new .claude/dogfood/ mail
and journal turn changes) and gitmodules-drift (vendored-repo drift after
.gitmodules or .repos/config.json changes).'
fi
# Where savvy-mcp cannot learn the project (silk_mcp_needs_cwd: Copilot, whose
# MCP servers start at the plugin root with no roots and no project variable),
# every tool call must carry the project as `cwd`. Empty elsewhere, so the
# Claude Code text is unchanged.
MCP_CWD_NOTE=""
if silk_mcp_needs_cwd; then
	MCP_CWD_NOTE='
  ALWAYS pass cwd (the absolute path of the project root) to every savvy-mcp
  tool on this host: the server starts in the plugin directory and cannot
  find the project on its own, so a call without cwd inspects the wrong tree.'
fi

# No apostrophes in the body below, for the reason given at the terminal block:
# bash before 4 misparses this heredoc when it holds an odd number of them.
# __test__/bash32-syntax.bats parses every built script under /bin/bash.
CONTEXT=$(cat <<CONTEXT
<silk_capabilities>
This is a Silk Suite workspace. The silk plugin provides the savvy-mcp server,
two domain agents, skills and a Biome LSP. They encode the package boundaries,
conventions and exclusion rules of this repo, so use the matching one before
you rebuild an answer from shell output or memory.${MONITORS}

<mcp_tools server="savvy-mcp" prefix="${MCP_PREFIX}">
  workspace_info, turbo_inspect, biome_check, changeset_inspect,
  changeset_validate, changeset_preview, changeset_deps_detect,
  changeset_deps_regen, repos_inspect, repos_manage.${MCP_CWD_NOTE}
</mcp_tools>

<agents>
  changeset-manager, turborepo — scope in the agent listing. Dispatch
  changeset-manager when implementation work concludes and a changeset pass is
  due — proactively, without waiting for a slash command.
</agents>

<biome>
The Biome LSP reports diagnostics on files you edit automatically; biome_check
covers wider checks and every fix pass. Direct Bash Biome is DENIED (any
route: bare, path-prefixed, exec, npx/bunx/dlx, sudo/env-wrapped) except
pnpm/yarn/bun/npm lint, lint:fix, lint:fix:unsafe at the repo root — a direct
invocation skips the repo config and can corrupt .repos/** vendored
submodules.
</biome>

<subagents>
Give each subagent the model and effort its task needs, where you can set
them: Sonnet at medium effort is often enough for development from a
well-written plan; use a higher model such as Opus for reviews and for harder
or loosely defined problems.

You MUST prune the subagents you spawn: idle ones make the session hard for
the user to follow and waste tokens. The moment a subagent reports, decide
whether you will retask it. If not, shut it down then, not at the end of the
session. Before you end a turn, check that no finished subagent is still
running.
</subagents>
${TERMINAL_BLOCK}
<active_hooks>
Guards cover commit messages (the commitlint contract —
load the commit-create skill before composing, not after a rejection) and,
more loosely, PR bodies (markdown, headers and fences are fine there;
load the pr-body skill), writes under
.repos/** (use repos_manage or savvy repos instead), pushes while dogfood
file: overrides are linked, and validation of any .changeset/*.md you write.
A deny explains itself. The Stop-time missing-changeset note is addressed to
the user, not you; no hook blocks for a missing changeset — that is a human
judgement CI enforces on the PR. Never work around a hook or disable a check
to get a commit through; if something blocks you, stop and tell the user.
</active_hooks>
</silk_capabilities>
CONTEXT
)

hook_context "$CONTEXT"

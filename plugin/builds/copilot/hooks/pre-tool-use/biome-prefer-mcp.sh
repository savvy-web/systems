#!/usr/bin/env bash
set -euo pipefail

# PreToolUse (matcher: Bash) — when the main agent starts a package script
# whose body runs Biome (`pnpm lint`, `npm run lint:fix`), remind it once per
# session that mcp__plugin_silk_savvy-mcp__biome_check returns typed
# diagnostics. NEVER blocks: it sends context only, so the script runs.
#
# It says NOTHING about a direct Biome invocation (the bare binary, a
# path-prefixed one, `pnpm exec`, `npx`, a script literally named `biome`).
# biome-direct-deny.sh denies every one of those on the same call. This hook
# used to nudge on them too, with a list of cases where "the Bash biome
# command" was fine, so the model got a deny and a permission for one command.
# One hook owns each command now: the deny owns direct invocations, this one
# owns package scripts. __test__/pre-tool-use-biome-prefer-mcp.bats pins that
# no command gets both.
#
# On Copilot the context is not honoured on PreToolUse (hook-output-ignored),
# so this hook does nothing there.

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

hook_require_input

# Subagent guard, before any detection work. `agent_id` is in the envelope
# only inside a dispatched subagent. A subagent runs with its own `tools`
# list, so a reminder about biome_check is either redundant (it has the tool)
# or a dead end (it does not, and gets "No such tool available"). The hook
# cannot tell which, so it stays silent for every subagent. This runs before
# the once-per-session marker is touched, so a subagent's call does not use up
# the main thread's reminder (savvy-web/systems#247).
AGENT_ID=$(hook_input agent_id)
if [ -n "$AGENT_ID" ]; then
	hook_noop
	exit 0
fi

COMMAND=$(hook_input tool_input.command)
[ -z "$COMMAND" ] && { hook_noop; exit 0; }

# A package-manager or turbo script whose package.json body mentions biome.
# Best-effort: only the project's root package.json is read, so a
# workspace-scoped call (`pnpm --filter <pkg> lint`, `pnpm -C <dir> run lint`)
# whose script lives in a sub-package may be missed. That is acceptable for a
# reminder.
#
# A script literally NAMED biome is skipped: `pnpm biome` and `npm run biome`
# reduce to the binary name, and biome-direct-deny.sh denies them.
is_biome=0
script=$(echo "$COMMAND" \
	| grep -Eo '(pnpm|npm|yarn|bun|turbo)[[:space:]]+(run[[:space:]]+)?[A-Za-z0-9:_-]+' 2>/dev/null \
	| head -n1 | awk '{ print $NF }' || true)
if [ -n "${script:-}" ] && [ "$script" != "biome" ]; then
	root=$(hook_project_dir)
	if [ -f "$root/package.json" ]; then
		body=$(jq -r --arg s "$script" '.scripts[$s] // empty' "$root/package.json" 2>/dev/null || true)
		if echo "${body:-}" | grep -q 'biome'; then
			is_biome=1
		fi
	fi
fi

[ "$is_biome" -eq 0 ] && { hook_noop; exit 0; }

# Once per session, keyed on the envelope session_id. With no session_id a
# fixed key keeps the once-only rule.
SESSION_ID=$(hook_input session_id)
# session_id is untrusted envelope input. A value holding a path separator or
# `..` could leave ~/.claude/session-env/, so it falls back to the fixed key.
case "$SESSION_ID" in
	*/* | *..*) SESSION_ID="" ;;
esac
marker_dir="${HOME}/.claude/session-env/${SESSION_ID:-_no-session}"
marker="${marker_dir}/biome-prefer-mcp.nudged"
if [ -f "$marker" ]; then
	hook_noop
	exit 0
fi
mkdir -p "$marker_dir" 2>/dev/null || true
# An exclusive create. The Claude Code build registers this script under one
# `if` entry per package manager (pluginfinity.config.ts), so a command naming
# two of them starts it twice at once; only the run that makes the marker
# speaks. A marker that cannot be written at all still lets the reminder out.
if ! (set -C; : > "$marker") 2>/dev/null && [ -f "$marker" ]; then
	hook_noop
	exit 0
fi

REMINDER='<reminder>
You ran a lint script through Bash. It works, and you may continue. For the next fix pass, prefer the mcp__plugin_silk_savvy-mcp__biome_check tool: it returns typed diagnostics, and write: true applies the safe fixes.
</reminder>'

hook_context "$REMINDER"
exit 0

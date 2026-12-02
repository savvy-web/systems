#!/usr/bin/env bash
set -euo pipefail

# PreToolUse hook (matcher: Bash): check the message of a commit-related
# command (git commit, gh pr create|edit, in any segment of the command)
# against the commitlint contract through `savvy commit hook
# pre-commit-message`.
#
# It approves nothing. The plugin once auto-allowed a list of "safe" Bash
# commands here; a pattern anchored at the start let compound commands
# through (`ls && rm -rf ~/x`), and granting Bash permissions is the user's
# call, made in Claude Code's own permission rules, not a plugin's.
#
# The Claude Code build registers this script under two `if` rules, so a
# command matching both starts it twice; silk_claim_call lets one through.

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

hook_require_input
COMMAND=$(hook_input tool_input.command)
[ -z "$COMMAND" ] && exit 0

# The pre-commit-message check via CLI. The CLI answers in Claude
# Code's shape; hook_relay re-emits it for the running host. CLI
# failures are logged and the hook falls through to a no-op, so a broken CLI
# never blocks the agent (fail-open).
# `--message`: only a command that carries its message on the command line.
# commit.sh reads a file and validates it itself, so there is nothing to check.
if bash "${SILK_HOOK_LIB}/is-commit-related.sh" "$COMMAND" --message; then
	silk_claim_call pre-commit-message || exit 0
	hook_cd_project || true
	RUN=$(silk_cli_runner)
	ENVELOPE=$(hook_envelope claude)
	err=$(mktemp -t silk-commit-pre-bash.XXXXXX)
	out=""
	if ! out=$(printf '%s\n' "$ENVELOPE" | $RUN savvy commit hook pre-commit-message 2>"$err"); then
		hook_log "savvy commit hook pre-commit-message failed: $(tr '\n' ' ' <"$err")"
	fi
	rm -f "$err"
	# Empty CLI output relays as a no-op; non-JSON output is logged by
	# hook_relay and answered with a no-op here.
	hook_relay "$out" || hook_noop
fi
exit 0

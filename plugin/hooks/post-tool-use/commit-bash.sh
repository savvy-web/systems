#!/usr/bin/env bash
set -euo pipefail

# PostToolUse hook (matcher: Bash): after a commit-related command finishes
# (git commit, gh pr create|edit, or the commit-create skill's commit.sh), run
# `savvy commit hook post-commit-verify` and relay its advice (commitlint
# failure, unsigned commit, missing Closes trailer) as additionalContext.
# Never blocks; a broken CLI is logged and ignored.
#
# Silent when the commit is fine: the CLI prints nothing then, and so does
# this hook. It also stays silent when nothing was committed (an interrupted
# run, or commit.sh refusing the message), because the CLI reads HEAD and
# would report on an older commit.
#
# The Claude Code build registers this script under more than one `if` entry
# (pluginfinity.config.ts), so one tool call can start it twice.
# silk_claim_call lets only the first run through.

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

hook_require_input
COMMAND=$(hook_input tool_input.command)
INTERRUPTED=$(hook_input tool_response.interrupted)

[ -z "$COMMAND" ] && exit 0
[ "$INTERRUPTED" = "true" ] && exit 0

if ! bash "${SILK_HOOK_LIB}/is-commit-related.sh" "$COMMAND"; then
	exit 0
fi

# commit.sh prints this line when it refuses a message, and commits nothing.
case "$(hook_input tool_response)" in
	*"COMMIT BLOCKED"*) exit 0 ;;
esac

silk_claim_call post-commit-verify || exit 0

# Copilot runs hooks from the plugin root; the CLI must run in the project.
hook_cd_project || true
RUN=$(silk_cli_runner)
ENVELOPE=$(hook_envelope claude)
err=$(mktemp -t silk-commit-post-bash.XXXXXX)
out=""
if ! out=$(printf '%s\n' "$ENVELOPE" | $RUN savvy commit hook post-commit-verify 2>"$err"); then
	hook_log "savvy commit hook post-commit-verify failed: $(tr '\n' ' ' <"$err")"
fi
rm -f "$err"
# Empty CLI output relays as a no-op; non-JSON output is logged by hook_relay
# and answered with a no-op here.
hook_relay "$out" || hook_noop

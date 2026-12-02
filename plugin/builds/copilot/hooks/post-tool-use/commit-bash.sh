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

# The gh pr create|edit segment, if any (the PR-body check below), and
# whether the command may have made a commit or a PR here (the CLI check).
PR_SEGMENT=$(bash "${SILK_HOOK_LIB}/is-commit-related.sh" "$COMMAND" --pr || true)
RELATED=0
if bash "${SILK_HOOK_LIB}/is-commit-related.sh" "$COMMAND"; then
	RELATED=1
fi
[ "$RELATED" -eq 0 ] && [ -z "$PR_SEGMENT" ] && exit 0

# commit.sh prints this line when it refuses a message, and commits nothing.
case "$(hook_input tool_response)" in
	*"COMMIT BLOCKED"*) exit 0 ;;
esac

silk_claim_call post-commit-verify || exit 0

out=""
if [ "$RELATED" -eq 1 ]; then
	# Copilot runs hooks from the plugin root; the CLI must run in the project.
	hook_cd_project || true
	RUN=$(silk_cli_runner)
	ENVELOPE=$(hook_envelope claude)
	err=$(mktemp -t silk-commit-post-bash.XXXXXX)
	if ! out=$(printf '%s\n' "$ENVELOPE" | $RUN savvy commit hook post-commit-verify 2>"$err"); then
		hook_log "savvy commit hook post-commit-verify failed: $(tr '\n' ' ' <"$err")"
	fi
	rm -f "$err"
fi

# A PR body with no silk-release managed region was written without the
# pr-body skill, often by copying an earlier PR. In a Silk workspace, say so
# and carry any CLI advice along: a hook sends one answer. A body the hook
# cannot see (--body-file from stdin with no heredoc, an unreadable file) is
# left alone.
PR_BODY_NOTE='<pr_body_standard>
This PR body has no <!-- silk-release:start --> managed region, so it does not follow the PR-body standard of this repository. Load the pr-body skill, then rewrite the body with gh pr edit in the format it gives. The skill is the only source of that format. Do not copy the body of an earlier PR: many predate the standard.
</pr_body_standard>'

# pr_body_lacks_region <gh pr segment> <whole command>
pr_body_lacks_region() {
	local seg="$1" cmd="$2" file cwd
	local body_re='[[:space:]](--body|--body-file|-b|-F)([[:space:]=]|$)'
	local file_re='[[:space:]](--body-file|-F)[[:space:]=]+("[^"]+"|'\''[^'\'']+'\''|[^[:space:]]+)'
	[ -n "$seg" ] || return 1
	# gh pr edit writes a body only when it is given one.
	if [[ "$seg" =~ ^gh[[:space:]]+pr[[:space:]]+edit ]] && ! [[ "$seg" =~ $body_re ]]; then
		return 1
	fi
	case "$cmd" in *"silk-release:start"*) return 1 ;; esac
	silk_is_workspace "$(hook_project_dir)" || return 1
	if [[ "$seg" =~ $file_re ]]; then
		file="${BASH_REMATCH[2]}"
		file="${file#[\"\']}"
		file="${file%[\"\']}"
		if [ "$file" = "-" ]; then
			case "$cmd" in *"<<"*) return 0 ;; *) return 1 ;; esac
		fi
		if [ "${file#/}" = "$file" ]; then
			cwd=$(hook_input cwd)
			[ -n "$cwd" ] && file="${cwd}/${file}"
		fi
		[ -r "$file" ] || return 1
		grep -q "silk-release:start" "$file" && return 1
	fi
	return 0
}

if pr_body_lacks_region "$PR_SEGMENT" "$COMMAND"; then
	cli_ctx=$(jq -r '.hookSpecificOutput.additionalContext // .additionalContext // empty' <<<"$out" 2>/dev/null || true)
	if [ -n "$cli_ctx" ]; then
		hook_context "${PR_BODY_NOTE}

${cli_ctx}"
	else
		hook_context "$PR_BODY_NOTE"
	fi
	exit 0
fi

# Empty CLI output relays as a no-op; non-JSON output is logged by hook_relay
# and answered with a no-op here.
hook_relay "$out" || hook_noop

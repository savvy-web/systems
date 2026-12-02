#!/usr/bin/env bash
set -euo pipefail

# PreToolUse hook (matchers: the GitKraken and GitHub MCP servers): check the
# body of a pull request opened or edited through an MCP tool against the
# same rules a `gh pr create|edit` body gets on the Bash path, through
# `savvy commit hook pre-commit-message`.
#
# It approves nothing. It once auto-allowed a list of MCP ops, which had
# grown to write ops (create_pull_request, create_branch, git_checkout, ...);
# granting permissions is the user's call, not a plugin's.
#
# The CLI reads a Bash envelope, so the hook builds one: the MCP call's
# title and body become `gh pr create|edit --title '<t>' --body '<b>'`.
# A CLI failure is logged and the call proceeds (fail-open).

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

hook_require_input
TOOL=$(hook_input tool_name)
[ -z "$TOOL" ] && exit 0

# silk_mcp_split reads the server and the op from the tool name: a server the
# user configured (mcp__gitkraken__*, mcp__github-<scope>__*) or one a plugin
# installed (mcp__plugin_<plugin>_gitkraken__*).
silk_mcp_split "$TOOL" || exit 0

case "${SILK_MCP_SERVER}:${SILK_MCP_OP}" in
	github:create_pull_request | gk:pull_request_create) VERB=create ;;
	github:update_pull_request) VERB=edit ;;
	*) exit 0 ;;
esac

BODY=$(hook_input tool_input.body)
[ -z "$BODY" ] && exit 0
TITLE=$(hook_input tool_input.title)

# _sq <text> — <text> as one single-quoted shell word.
_sq() {
	local q="'\\''"
	printf "'%s'" "${1//\'/$q}"
}

COMMAND="gh pr ${VERB}"
[ -n "$TITLE" ] && COMMAND="${COMMAND} --title $(_sq "$TITLE")"
COMMAND="${COMMAND} --body $(_sq "$BODY")"

hook_cd_project || true
RUN=$(silk_cli_runner)
ENVELOPE=$(hook_envelope claude | jq -c --arg c "$COMMAND" '.tool_name = "Bash" | .tool_input = {command: $c}')
err=$(mktemp -t silk-commit-pre-mcp.XXXXXX)
out=""
if ! out=$(printf '%s\n' "$ENVELOPE" | $RUN savvy commit hook pre-commit-message 2>"$err"); then
	hook_log "savvy commit hook pre-commit-message failed: $(tr '\n' ' ' <"$err")"
fi
rm -f "$err"
hook_relay "$out" || hook_noop

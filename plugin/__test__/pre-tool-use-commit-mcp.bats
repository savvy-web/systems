#!/usr/bin/env bats
# __test__/pre-tool-use-commit-mcp.bats
#
# Coverage for hooks/pre-tool-use/commit-mcp.sh. It approves nothing: every
# GitKraken or GitHub MCP call, read or write, gets no allow (the old
# auto-allow lists are gone). A pull request opened or edited through MCP
# (github create_pull_request / update_pull_request, GitKraken
# pull_request_create) has its title and body sent to
# `savvy commit hook pre-commit-message` as a `gh pr` Bash envelope, and the
# CLI's answer is relayed. The CLI is a stub here.

load common

HOOK="hooks/pre-tool-use/commit-mcp.sh"

silk_file_setup() {
	common_setup
}

# jq helper — read the permission decision out of the hook's JSON output.
_decision() {
	jq -r '(.hookSpecificOutput.permissionDecision // .permissionDecision) // empty' <<< "$1"
}

@test "gk read op (git_status): no allow" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-gk-read.json"
	[ "$status" -eq 0 ]
	[ "$(_decision "$output")" != "allow" ]
	done
}

@test "gk op (git_reflog): silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-gk-unlisted.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "gitkraken server name, read op (git_status): no allow" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-gitkraken-read.json"
	[ "$status" -eq 0 ]
	[ "$(_decision "$output")" != "allow" ]
	done
}

@test "GitKraken cased server name, read op (git_log_or_diff): no allow" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-gitkraken-cased-read.json"
	[ "$status" -eq 0 ]
	[ "$(_decision "$output")" != "allow" ]
	done
}

@test "gitkraken git_push NOT auto-allowed (remote-mutating op stays prompt-gated): silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-gitkraken-push.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "gitkraken git_add_or_commit NOT auto-allowed (would bypass commit validation): silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-gitkraken-commit.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "unscoped github read op (list_issues): no allow" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-github-read.json"
	[ "$status" -eq 0 ]
	[ "$(_decision "$output")" != "allow" ]
	done
}

@test "scoped github server (mcp__github-savvy-web__list_issues): no allow" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-github-scoped-read.json"
	[ "$status" -eq 0 ]
	[ "$(_decision "$output")" != "allow" ]
	done
}

@test "github op (delete_file): silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-github-unlisted.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "plugin-namespaced gitkraken server (mcp__plugin_gitkraken_gitkraken__git_status): no allow" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-plugin-gitkraken-read.json"
	[ "$status" -eq 0 ]
	[ "$(_decision "$output")" != "allow" ]
	done
}

@test "plugin-namespaced github server (mcp__plugin_github_github__list_issues): no allow" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-plugin-github-read.json"
	[ "$status" -eq 0 ]
	[ "$(_decision "$output")" != "allow" ]
	done
}

@test "plugin-namespaced gitkraken git_push NOT auto-allowed: silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-plugin-gitkraken-push.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "another plugin's server with a listed op name (savvy-mcp): silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-plugin-other-server.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "non-MCP tool name (Bash): silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-non-matching.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "empty tool_name: silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-empty.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "malformed JSON input: no-op (fails open)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run_stdin "$HOOK" 'not json'
	[ "$status" -eq 0 ]
	[ "$output" = "{}" ]
	done
}

@test "no MCP op is auto-allowed any more, write ops included" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local f
	for f in pretooluse.mcp-github-write-ops.json pretooluse.mcp-gk-read.json pretooluse.mcp-github-read.json \
		pretooluse.dogfood-mcp-github-create-pull-request.json pretooluse.dogfood-mcp-github-update-pull-request.json \
		pretooluse.dogfood-mcp-pull-request-create.json; do
		silk_run "$HOOK" "${FIXTURES_DIR}/$f"
		[ "$status" -eq 0 ]
		[ "$(_decision "$output")" != "allow" ]
	done
	done
}

_stub_cli_capture() {
	make_repo_project >/dev/null
	force_npm_runner
	use_stub_bin
	export SILK_STDIN_CAPTURE="${SILK_TMP}/cli-stdin.json"
	write_stub npx <<'STUB'
#!/usr/bin/env bash
cat >"${SILK_STDIN_CAPTURE}"
printf '%s\n' '{"hookSpecificOutput":{"hookEventName":"PreToolUse","additionalContext":"CLI-PR-ADVICE"}}'
STUB
}

@test "github create_pull_request: the body goes to the CLI as a gh pr create envelope" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_stub_cli_capture
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-github-create-pr-body.json"
	[ "$status" -eq 0 ]
	[ "$(_decision "$output")" != "allow" ]
	expect_context_contains "CLI-PR-ADVICE"
	[ "$(jq -r .tool_name "$SILK_STDIN_CAPTURE")" = "Bash" ]
	local cmd
	cmd=$(jq -r .tool_input.command "$SILK_STDIN_CAPTURE")
	[[ "$cmd" == "gh pr create --title 'feat: add a thing' --body '## Summary"* ]]
	# The apostrophe in the body survives as one shell word.
	[[ "$cmd" == *"It'\\''s here"* ]]
	done
}

@test "gitkraken pull_request_create: checked through the CLI" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_stub_cli_capture
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.mcp-gitkraken-pr-create-body.json"
	[ "$status" -eq 0 ]
	expect_context_contains "CLI-PR-ADVICE"
	[[ "$(jq -r .tool_input.command "$SILK_STDIN_CAPTURE")" == "gh pr create --title 'fix: a bug' --body 'Fixes the bug.'" ]]
	done
}

@test "a PR call with no body: the CLI is not run" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_stub_cli_capture
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.dogfood-mcp-github-create-pull-request.json"
	[ "$status" -eq 0 ]
	[ ! -e "$SILK_STDIN_CAPTURE" ]
	done
}

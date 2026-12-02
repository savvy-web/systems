#!/usr/bin/env bats
# __test__/pre-tool-use-commit-bash.bats
#
# Coverage for hooks/pre-tool-use/commit-bash.sh:
#   - Hot path: a command matching the safe-bash allow-list is auto-allowed.
#   - Cold path: a commit-shaped command (git commit / gh pr create|edit) is
#     piped to `savvy commit hook pre-commit-message` and the CLI's stdout
#     flows straight through as the decision. CLI failures fail open (exit 0).
#   - Everything else exits 0 silently.
#
# The cold-path tests pin the runner to npm and stub `npx` so no real savvy
# CLI is invoked. See test_helper.bash (use_stub_bin / force_npm_runner).

load common

HOOK="hooks/pre-tool-use/commit-bash.sh"

silk_file_setup() {
	common_setup
}

# _bash_fixture <command> — a PreToolUse Bash envelope for <command>, written
# under the test's temp dir; echoes its path.
_bash_fixture() {
	local f="${SILK_TMP}/bash-$RANDOM$RANDOM.json"
	jq -n --arg c "$1" '{session_id: "test-bash", hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: {command: $c}}' >"$f"
	echo "$f"
}

# The hook approves nothing: the auto-allow hot path is gone (D1). Each of
# these came back ALLOW under the old prefix-anchored safe list.
@test "no Bash command is auto-allowed, compound and destructive forms included" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local cmd f
	while IFS= read -r cmd; do
		f=$(_bash_fixture "$cmd")
		silk_run "$HOOK" "$f"
		[ "$status" -eq 0 ]
		[ "$(_decision)" != "allow" ] || {
			echo "allowed: $cmd" >&2
			return 1
		}
	done <<'CMDS'
git status
ls && rm -rf ~/x
git status; rm -rf node_modules
ls $(rm -rf x)
cat x | sh
find . -exec rm {} +
gh api -X DELETE repos/o/r
git checkout -- .
git branch -D main
git config --global core.hooksPath /tmp/x
pnpm exec rm -rf /
echo hi > .bashrc
git push origin +main
git push origin :feature
CMDS
	done
}

# _stub_capture_cli — a CLI stub that records each run's stdin command.
_stub_capture_cli() {
	make_repo_project >/dev/null
	force_npm_runner
	use_stub_bin
	export SILK_CLI_CALLS="${SILK_TMP}/cli-calls"
	: >"$SILK_CLI_CALLS"
	write_stub npx <<'STUB'
#!/usr/bin/env bash
jq -r .tool_input.command >>"$SILK_CLI_CALLS"
exit 0
STUB
}

@test "a commit or PR in any segment, or behind VAR=value, reaches the message check" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_stub_capture_cli
	local cmd f
	while IFS= read -r cmd; do
		: >"$SILK_CLI_CALLS"
		f=$(_bash_fixture "$cmd")
		silk_run "$HOOK" "$f"
		[ "$status" -eq 0 ]
		[ -s "$SILK_CLI_CALLS" ] || {
			echo "not checked: $cmd" >&2
			return 1
		}
	done <<'CMDS'
cd x && gh pr create --body "hi"
GH_TOKEN=abc gh pr create --body "hi"
git add -A && git commit -m "feat: x"
env A=1 git commit -m "feat: x"
CMDS
	# And not for a command that only mentions one.
	: >"$SILK_CLI_CALLS"
	silk_run "$HOOK" "$(_bash_fixture 'echo "git commit" && ls')"
	[ ! -s "$SILK_CLI_CALLS" ]
	done
}

@test "unrelated, non-safe, non-commit command: silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.bash-unrelated.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "empty command: silent exit 0" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.bash-empty.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "git commit: routes to cold path, the CLI's deny is relayed in the host's shape" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_repo_project >/dev/null
	force_npm_runner
	use_stub_bin
	write_stub npx <<'STUB'
#!/usr/bin/env bash
cat >"${SILK_STDIN_CAPTURE}"
printf '%s\n' '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"CLI-PRE-COMMIT-RAN"}}'
exit 0
STUB
	export SILK_STDIN_CAPTURE="${SILK_TMP}/cli-stdin.json"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.bash-commit.json"
	[ "$status" -eq 0 ]
	[ "$(_decision)" = "deny" ]
	[ "$(_reason)" = "CLI-PRE-COMMIT-RAN" ]
	# The CLI decodes Claude Code's envelope on both hosts.
	[ "$(jq -r .hook_event_name "$SILK_STDIN_CAPTURE")" = "PreToolUse" ]
	[ "$(jq -r .tool_name "$SILK_STDIN_CAPTURE")" = "Bash" ]
	[[ "$(jq -r .tool_input.command "$SILK_STDIN_CAPTURE")" == *"git commit"* ]]
	done
}

@test "git commit with a failing CLI: fails open (exit 0, error logged)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_repo_project >/dev/null
	force_npm_runner
	use_stub_bin
	write_stub npx <<'STUB'
#!/usr/bin/env bash
cat >/dev/null 2>&1 || true
echo 'cli exploded' >&2
exit 1
STUB
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.bash-commit.json"
	assert_hook_noop
	[ -f "$SILK_ERROR_LOG" ]
	grep -q "pre-commit-message failed" "$SILK_ERROR_LOG"
	done
}

@test "git commit: the CLI's advice is context on Claude Code and a no-op on Copilot" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_repo_project >/dev/null
	force_npm_runner
	use_stub_bin
	write_stub npx <<'STUB'
#!/usr/bin/env bash
cat >/dev/null 2>&1 || true
printf '%s\n' '{"hookSpecificOutput":{"hookEventName":"PreToolUse","additionalContext":"CLI-ADVICE"}}'
STUB
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.bash-commit.json"
	[ "$status" -eq 0 ]
	expect_context_contains "CLI-ADVICE"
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

# commit.sh carries its message in a file and validates it itself, so the
# message check has nothing to read on the command line: the CLI is not run.
# (The PostToolUse check does run for it; see post-tool-use-commit-bash.bats.)
@test "commit.sh: no message on the command line, so the CLI is not run" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_repo_project >/dev/null
	force_npm_runner
	use_stub_bin
	export SILK_CLI_CALLS="${SILK_TMP}/cli-calls"
	: >"$SILK_CLI_CALLS"
	write_stub npx <<'STUB'
#!/usr/bin/env bash
cat >/dev/null 2>&1 || true
echo ran >>"$SILK_CLI_CALLS"
printf '%s\n' '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"CLI-PRE-COMMIT-RAN"}}'
STUB
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.bash-commit-script.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	[ ! -s "$SILK_CLI_CALLS" ]
	done
}

# D14: silk_claim_call's per-call claims live under the plugin data directory,
# and a claim older than an hour is removed when the next one is made.
@test "claims go under the plugin data directory and stale ones are pruned" {
	silk_setup claude
	make_silk_project >/dev/null
	export CLAUDE_PLUGIN_DATA="${SILK_TMP}/plugin-data"
	local dir="${CLAUDE_PLUGIN_DATA}/sessions/claim-sess"
	mkdir -p "$dir"
	: >"${dir}/pre-commit-message.old"
	touch -t 202001010000 "${dir}/pre-commit-message.old"
	local f="${SILK_TMP}/claim.json"
	jq -n --arg d "$CLAUDE_PROJECT_DIR" '{session_id: "claim-sess", tool_use_id: "toolu_1", cwd: $d,
		hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: {command: "git commit -m \"feat: x\""}}' >"$f"
	force_npm_runner
	use_stub_bin
	write_stub npx <<'STUB'
#!/usr/bin/env bash
echo '{}'
STUB
	silk_run hooks/pre-tool-use/commit-bash.sh "$f"
	[ "$status" -eq 0 ]
	[ -e "${dir}/pre-commit-message.toolu_1" ]
	[ ! -e "${dir}/pre-commit-message.old" ]
	[ ! -e "${HOME}/.claude/session-env" ]
}

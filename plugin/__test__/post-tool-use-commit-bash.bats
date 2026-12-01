#!/usr/bin/env bats
# __test__/post-tool-use-commit-bash.bats
#
# Coverage for hooks/post-tool-use/commit-bash.sh: after a commit-shaped Bash
# command completes (and was NOT interrupted), pipe the envelope to
# `savvy commit hook post-commit-verify` and let its stdout flow through.
# Non-commit commands, interrupted runs, and empty commands exit 0 silently.
#
# This hook emits no wrapper JSON of its own — its only output is the CLI's.

load common

HOOK="hooks/post-tool-use/commit-bash.sh"

silk_file_setup() {
	common_setup
}

_stub_ok_cli() {
	make_repo_project >/dev/null
	force_npm_runner
	use_stub_bin
	write_stub npx <<'STUB'
#!/usr/bin/env bash
cat >/dev/null 2>&1 || true
printf '%s\n' '{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"CLI-POST-VERIFY-RAN"}}'
exit 0
STUB
}

@test "committed (not interrupted): CLI post-verify advice is relayed as context" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_stub_ok_cli
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-commit.json"
	[ "$status" -eq 0 ]
	expect_context_contains "CLI-POST-VERIFY-RAN"
	done
}

@test "interrupted commit: silent no-op (CLI not invoked)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_stub_ok_cli
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-interrupted.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "non-commit command (ls -la): silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-unrelated.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "empty command: silent no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-empty.json"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "failing CLI: fails open (exit 0, error logged)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_repo_project >/dev/null
	force_npm_runner
	use_stub_bin
	write_stub npx <<'STUB'
#!/usr/bin/env bash
cat >/dev/null 2>&1 || true
echo 'verify exploded' >&2
exit 1
STUB
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-commit.json"
	assert_hook_noop
	[ -f "$SILK_ERROR_LOG" ]
	grep -q "post-commit-verify failed" "$SILK_ERROR_LOG"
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

# --- commit.sh, the commit path the commit-create skill mandates -------------
#
# `bash …/commit-create/scripts/commit.sh <file>` is commit-related for this
# hook, so the post-commit check runs for it. The check prints nothing when
# the commit is fine, and so does the hook.

# _recording_cli <stdout-line> — a stub CLI that appends one line to
# $SILK_CLI_CALLS per run and prints <stdout-line> (nothing when empty).
_recording_cli() {
	make_repo_project >/dev/null
	force_npm_runner
	use_stub_bin
	export SILK_CLI_CALLS="${SILK_TMP}/cli-calls"
	export SILK_CLI_SAYS="${1:-}"
	: >"$SILK_CLI_CALLS"
	write_stub npx <<'STUB'
#!/usr/bin/env bash
cat >/dev/null 2>&1 || true
echo ran >>"$SILK_CLI_CALLS"
[ -n "${SILK_CLI_SAYS:-}" ] && printf '%s\n' "$SILK_CLI_SAYS"
exit 0
STUB
}

_cli_calls() { wc -l <"$SILK_CLI_CALLS" | tr -d ' '; }

ADVICE='{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"CLI-POST-VERIFY-RAN"}}'

# _script_fixture <command> [tool_use_id] — the commit.sh fixture with another
# command (and call id).
_script_fixture() {
	local out="${SILK_TMP}/fixture-$RANDOM.json"
	jq --arg c "$1" --arg id "${2:-toolu_$RANDOM}" '.tool_input.command = $c | .tool_use_id = $id' \
		"${FIXTURES_DIR}/posttooluse.bash-commit-script.json" >"$out"
	echo "$out"
}

@test "commit.sh: a clean commit runs the check and says nothing" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_recording_cli ""
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-commit-script.json"
	[ "$(_cli_calls)" = "1" ]
	assert_hook_noop
	[ -z "$(_context)" ]
	done
}

@test "commit.sh: the check's advice is relayed as context" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_recording_cli "$ADVICE"
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-commit-script.json"
	[ "$status" -eq 0 ]
	[ "$(_cli_calls)" = "1" ]
	expect_context_contains "CLI-POST-VERIFY-RAN"
	done
}

@test "commit.sh: every spelling the skill and its allowed-tools rule produce is checked" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local cmd
	while IFS= read -r cmd; do
		_recording_cli "$ADVICE"
		silk_run "$HOOK" "$(_script_fixture "$cmd")"
		[ "$(_cli_calls)" = "1" ] || { echo "not checked: $cmd" >&2; return 1; }
		expect_context_contains "CLI-POST-VERIFY-RAN"
	done <<'CMDS'
bash /opt/plugins/silk/skills/commit-create/scripts/commit.sh /tmp/msg.txt
bash "/opt/plugins/silk/skills/commit-create/scripts/commit.sh" /tmp/msg.txt -- --amend
bash "/Users/a b/.claude/plugins/silk/skills/commit-create/scripts/commit.sh" msg.txt -- -S
bash '/opt/plugins/silk/skills/commit-create/scripts/commit.sh' /tmp/msg.txt
  bash skills/commit-create/scripts/commit.sh msg.txt
env GIT_AUTHOR_DATE=2026-01-01T00:00:00Z bash /opt/silk/skills/commit-create/scripts/commit.sh msg.txt
CMDS
	done
}

@test "commit.sh: a run that committed nothing (COMMIT BLOCKED) is not checked" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_recording_cli "$ADVICE"
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-commit-script-blocked.json"
	[ "$status" -eq 0 ]
	[ "$(_cli_calls)" = "0" ]
	[ -z "$output" ]
	done
}

@test "commit.sh: an interrupted run is not checked" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_recording_cli "$ADVICE"
	local fx="${SILK_TMP}/interrupted.json"
	jq '.tool_response.interrupted = true' "${FIXTURES_DIR}/posttooluse.bash-commit-script.json" >"$fx"
	silk_run "$HOOK" "$fx"
	[ "$status" -eq 0 ]
	[ "$(_cli_calls)" = "0" ]
	[ -z "$output" ]
	done
}

# Not commit.sh: another script of that name, the validator, a mention, and
# the `cd <repo> && …` form. The last commits in a repository the hook cannot
# name (it resolves the tree from the call's own cwd), so checking it would
# report on some other repository's HEAD.
@test "commands that only look like commit.sh are not checked" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local cmd
	while IFS= read -r cmd; do
		_recording_cli "$ADVICE"
		silk_run "$HOOK" "$(_script_fixture "$cmd")"
		[ "$status" -eq 0 ]
		[ "$(_cli_calls)" = "0" ] || { echo "checked: $cmd" >&2; return 1; }
		[ -z "$output" ]
	done <<'CMDS'
bash ./scripts/commit.sh /tmp/msg.txt
bash /opt/plugins/silk/skills/commit-create/scripts/validate-message.sh /tmp/msg.txt
cat /opt/plugins/silk/skills/commit-create/scripts/commit.sh
echo bash /opt/plugins/silk/skills/commit-create/scripts/commit.sh /tmp/msg.txt
cd /other/repo && bash /opt/plugins/silk/skills/commit-create/scripts/commit.sh /tmp/msg.txt
bash /opt/plugins/silk/skills/commit-create/scripts/commit.sh.bak /tmp/msg.txt
CMDS
	done
}

# The Claude Code build registers this script under two `if` entries, and a
# command that matches both starts it twice for one tool call. The second run
# must not repeat the advice.
@test "one tool call checked twice: the second run is silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_recording_cli "$ADVICE"
	local fx
	fx="$(_script_fixture 'git commit -m "feat: add a thing" && gh pr create --fill' toolu_twice_01)"
	silk_run "$HOOK" "$fx"
	[ "$status" -eq 0 ]
	expect_context_contains "CLI-POST-VERIFY-RAN"
	silk_run "$HOOK" "$fx"
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	[ "$(_cli_calls)" = "1" ]
	# Another call with the same command is checked again.
	silk_run "$HOOK" "$(_script_fixture 'git commit -m "feat: add a thing" && gh pr create --fill' toolu_twice_02)"
	expect_context_contains "CLI-POST-VERIFY-RAN"
	[ "$(_cli_calls)" = "2" ]
	done
}

@test "no tool_use_id: every run is checked (nothing to dedupe on)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_recording_cli "$ADVICE"
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-commit.json"
	silk_run "$HOOK" "${FIXTURES_DIR}/posttooluse.bash-commit.json"
	expect_context_contains "CLI-POST-VERIFY-RAN"
	[ "$(_cli_calls)" = "2" ]
	done
}

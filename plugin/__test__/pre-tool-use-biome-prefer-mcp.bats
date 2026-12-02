#!/usr/bin/env bats
# __test__/pre-tool-use-biome-prefer-mcp.bats
#
# Coverage for hooks/pre-tool-use/biome-prefer-mcp.sh: a once-per-session
# reminder, for the main agent only, when a package script whose body runs
# Biome is started through Bash (`pnpm lint`, `npm run lint:fix`). The script
# works and the reminder says so; it only points the next fix pass at
# mcp__plugin_silk_savvy-mcp__biome_check.
#
# The hook says NOTHING about a direct Biome invocation (the bare binary, a
# path-prefixed one, `pnpm exec`, `npx`, or a script literally named `biome`).
# biome-direct-deny.sh denies those on the same call, and a second hook
# telling the model when the direct command is fine would contradict the deny
# (the old nudge did exactly that). The last test pins the two hooks together.
#
# - The subagent guard (savvy-web/systems#247): with agent_id in the envelope
#   the hook stays silent, because a subagent may not have the tool.
# - The #248 false positives stay silent: "biome" as an argument or inside a
#   quoted string is not a script that runs Biome.

load common

# Claude Code only: the Copilot build does not register this hook (D12):
# its only answer is PreToolUse context, which Copilot ignores. The last test pins that.
SILK_TARGETS="claude"

HOOK="hooks/pre-tool-use/biome-prefer-mcp.sh"
DENY_HOOK="hooks/pre-tool-use/biome-direct-deny.sh"

silk_file_setup() {
	common_setup
}

# biome_project — a project whose lint scripts run Biome and whose build
# script does not. It also has a script literally named "biome", so the
# script-named direct forms would reach the package-script leg if the hook did
# not skip that name.
biome_project() {
	make_project >/dev/null
	jq -n '{name: "fixture", scripts: {
		lint: "biome check .",
		"lint:fix": "biome check --write .",
		biome: "biome check .",
		build: "tsc -p ."
	}}' > "${CLAUDE_PROJECT_DIR}/package.json"
}

# script_run <fixture> [hook] — run a hook with the fixture's cwd set to the
# project.
script_run() {
	local env_file
	env_file="$(envelope_with_cwd "$1" "$CLAUDE_PROJECT_DIR")"
	silk_run "${2:-$HOOK}" "$env_file"
}

_context() {
	jq -r '(.hookSpecificOutput.additionalContext // .additionalContext) // empty' <<< "$output"
}

_decision() {
	jq -r '(.hookSpecificOutput.permissionDecision // .permissionDecision) // empty' <<< "$output"
}

@test "pnpm lint, a script whose body runs biome: reminder emitted, no decision" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-lint.json"
	# Copilot honours no context on PreToolUse: the hook answers {} there.
	if ! silk_supports context; then assert_hook_noop; continue; fi
	[ "$status" -eq 0 ]
	expect_event_name PreToolUse
	[ "$(_decision)" = "" ]
	local ctx
	ctx="$(_context)"
	[[ "$ctx" == "<reminder>"* ]]
	[[ "$ctx" == *"mcp__plugin_silk_savvy-mcp__biome_check"* ]]
	done
}

@test "the reminder never says when a direct Bash biome command is acceptable" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-lint.json"
	if ! silk_supports context; then assert_hook_noop; continue; fi
	local ctx
	ctx="$(_context)"
	[ -n "$ctx" ]
	[[ "$ctx" != *"Use the Bash biome command"* ]]
	[[ "$ctx" != *"iome flag"* ]]
	[[ "$ctx" != *"<important>"* ]]
	done
}

@test "npm run lint:fix, 'run'-prefixed script whose body runs biome: reminder emitted" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-lint-fix.json"
	if ! silk_supports context; then assert_hook_noop; continue; fi
	[ "$status" -eq 0 ]
	[[ "$(_context)" == *"biome_check"* ]]
	done
}

@test "pnpm run build, a script whose body does not run biome: silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-build.json"
	[ "$status" -eq 0 ]
	[ "$output" = "{}" ]
	done
}

@test "pnpm lint in a project with no package.json: silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-lint.json"
	[ "$status" -eq 0 ]
	[ "$output" = "{}" ]
	done
}

@test "subagent envelope (agent_id present) + pnpm lint: silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-lint-subagent.json"
	[ "$status" -eq 0 ]
	[ "$output" = "{}" ]
	done
}

@test "subagent envelope (agent_id present) + direct biome command: silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_run "$HOOK" "${FIXTURES_DIR}/pretooluse.biome-bash-subagent.json"
	[ "$status" -eq 0 ]
	[ "$output" = "{}" ]
	done
}

@test "the reminder fires at most once per session for the main thread" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-lint.json"
	if ! silk_supports context; then assert_hook_noop; continue; fi
	[[ "$(_context)" == *"biome_check"* ]]
	# Second call, same session_id: the marker suppresses it.
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-lint.json"
	[ "$status" -eq 0 ]
	[ "$output" = "{}" ]
	done
}

@test "a subagent's lint call does not consume the main thread's one-time reminder" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	local session="shared-session-$RANDOM"
	local sub_fixture="${SILK_TMP}/sub-envelope.json"
	local main_fixture="${SILK_TMP}/main-envelope.json"
	jq --arg sid "$session" '.session_id = $sid' "${FIXTURES_DIR}/pretooluse.biome-script-lint-subagent.json" > "$sub_fixture"
	jq --arg sid "$session" '.session_id = $sid' "${FIXTURES_DIR}/pretooluse.biome-script-lint.json" > "$main_fixture"
	script_run "$sub_fixture"
	[ "$status" -eq 0 ]
	[ "$output" = "{}" ]
	script_run "$main_fixture"
	if ! silk_supports context; then assert_hook_noop; continue; fi
	[ "$status" -eq 0 ]
	[[ "$(_context)" == *"biome_check"* ]]
	done
}

# Direct invocations. biome-direct-deny.sh owns every one of these, so this
# hook must answer nothing: no context beside the deny.
@test "direct biome invocations, every spelling: silent (biome-direct-deny owns them)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	local fx
	for fx in biome-bash-direct pnpm-exec-biome absolute-path-biome chained-cd-biome biome-env-direct \
		biome-inline-assignment npm-run-biome pnpm-run-biome yarn-biome-no-run; do
		echo "fixture: $fx"
		script_run "${FIXTURES_DIR}/pretooluse.${fx}.json"
		[ "$status" -eq 0 ]
		[ "$output" = "{}" ]
	done
	done
}

@test "'biome' as an argument or inside a quoted string (#248), and unrelated commands: silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	local fx
	for fx in gh-issue-body-mentions-biome biome-grep-mention grep-biome-argument non-bash-unrelated npx-biome-mention; do
		echo "fixture: $fx"
		script_run "${FIXTURES_DIR}/pretooluse.${fx}.json"
		[ "$status" -eq 0 ]
		[ "$output" = "{}" ]
	done
	done
}

# The two Biome hooks run on the same Bash call. For one command the model
# must get a deny or a reminder, never both: the old nudge told it when the
# direct command was fine while the deny refused it.
@test "no command gets both a deny and a reminder" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	biome_project
	local fx env_file denied ctx denies=0 reminders=0
	for fx in biome-bash-direct pnpm-exec-biome absolute-path-biome chained-cd-biome biome-env-direct \
		biome-inline-assignment npm-run-biome pnpm-run-biome yarn-biome-no-run npx-biome-mention \
		biome-script-lint biome-script-lint-fix biome-script-build; do
		echo "fixture: $fx"
		# A fresh session id each time, so the once-per-session marker never
		# hides a reminder.
		env_file="${SILK_TMP}/pair-${fx}.json"
		jq --arg sid "pair-$fx-$RANDOM" --arg d "$CLAUDE_PROJECT_DIR" '.session_id = $sid | .cwd = $d' \
			"${FIXTURES_DIR}/pretooluse.${fx}.json" > "$env_file"
		silk_run "$DENY_HOOK" "$env_file"
		[ "$status" -eq 0 ]
		denied="$(_decision)"
		silk_run "$HOOK" "$env_file"
		[ "$status" -eq 0 ]
		ctx="$(_context)"
		if [ "$denied" = "deny" ]; then
			denies=$((denies + 1))
			[ -z "$ctx" ]
		fi
		if [ -n "$ctx" ]; then reminders=$((reminders + 1)); fi
	done
	# Controls: the loop saw real denies, and on a host with PreToolUse context
	# it saw real reminders, so the pairing check above could have failed.
	[ "$denies" -ge 6 ]
	if silk_supports context; then [ "$reminders" -ge 2 ]; fi
	done
}

@test "the Copilot build does not register pre-tool-use/biome-prefer-mcp.sh" {
	run jq -e '[.. | strings | select(test("pre-tool-use/biome-prefer-mcp.sh"))] | length > 0' "$PLUGIN_DIR/builds/copilot/com.github.copilot/hooks/hooks.json"
	[ "$status" -ne 0 ]
	jq -e '[.. | strings | select(test("pre-tool-use/biome-prefer-mcp.sh"))] | length > 0' "$PLUGIN_DIR/builds/claude/hooks/hooks.json" >/dev/null
}

# D14: the once-per-session marker lives in the plugin data directory, never
# under ~/.claude/session-env/.
@test "the marker goes under CLAUDE_PLUGIN_DATA, not ~/.claude" {
	silk_setup claude
	biome_project
	export CLAUDE_PLUGIN_DATA="${SILK_TMP}/plugin-data"
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-lint.json"
	[ "$status" -eq 0 ]
	[ ! -e "${HOME}/.claude/session-env" ]
	[ -n "$(find "${CLAUDE_PLUGIN_DATA}/sessions" -name 'biome-prefer-mcp.nudged' 2>/dev/null)" ]
}

@test "with no data directory, the marker falls back to the pluginfinity state directory" {
	silk_setup claude
	biome_project
	unset CLAUDE_PLUGIN_DATA
	script_run "${FIXTURES_DIR}/pretooluse.biome-script-lint.json"
	[ "$status" -eq 0 ]
	[ ! -e "${HOME}/.claude/session-env" ]
	[ -n "$(find "${XDG_STATE_HOME}/pluginfinity/silk/sessions" -name 'biome-prefer-mcp.nudged' 2>/dev/null)" ]
}

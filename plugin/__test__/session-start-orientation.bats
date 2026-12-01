#!/usr/bin/env bats
# __test__/session-start-orientation.bats
#
# Coverage for hooks/session-start/orientation.sh: on every session start, emit
# SessionStart additionalContext with the <silk_capabilities> surface (MCP
# tool, agent, and skill indexes).
#
# The hook no longer produces any session state. The SILK_* session variables
# are declared in pluginfinity.config.ts (`env`) and resolved by the generated
# runner, lib/pluginfinity/env-run.sh, with scripts/env-setup.sh detecting
# SILK_PACKAGE_MANAGER; session-start-env.bats covers that chain. The tests
# here pin that the hook writes no env file and leaves CLAUDE_ENV_FILE alone.
#
# No CLI shell-out — this hook is pure jq, so it needs no stubs.

load common

HOOK="hooks/session-start/orientation.sh"

silk_file_setup() {
	common_setup
}

@test "emits SessionStart context with the orientation payload" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	expect_event_name SessionStart
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	[[ "$ctx" == *"silk_capabilities"* ]]
	[[ "$ctx" == *"workspace_info"* ]]
	[[ "$ctx" == *"biome_check"* ]]
	[[ "$ctx" == *"changeset_inspect"* ]]
	# The skills listing fits its budget now, so the hook lists no skills.
	# commit-create and pr-body are not slash commands (user-invocable: false):
	# the text names them as skills to load, never as /silk:... commands.
	[[ "$ctx" != *"<skills>"* ]]
	[[ "$ctx" != *"/silk:commit-create"* ]]
	[[ "$ctx" != *"/silk:pr-body"* ]]
	[[ "$ctx" != *"/silk:changeset-style"* ]]
	[[ "$ctx" == *"load the commit-create skill"* ]]
	[[ "$ctx" == *"load the pr-body skill"* ]]
	# All ten tools are named once; their descriptions stay on the tools.
	local tool
	for tool in workspace_info turbo_inspect biome_check changeset_inspect changeset_validate \
		changeset_preview changeset_deps_detect changeset_deps_regen repos_inspect repos_manage; do
		[[ "$ctx" == *"$tool"* ]]
	done
	[[ "$ctx" != *"layout, package names, publish/version state"* ]]
	# The whole block stays small: it re-fires on every resume and compact.
	# The cap moved from 2600 to 2800 when the owner asked for the <subagents>
	# block (model and effort, pruning) on every start; it measures 2729 on
	# Claude Code and 2743 on Copilot, so new text still has to earn its place.
	[ "${#ctx}" -lt 2800 ]
	# The subagent-pruning rule goes out on every host and every terminal: an
	# idle subagent clutters the session and burns tokens with or without
	# iTerm2. It carries both of the owner's reasons, the moment to decide, and
	# the end-of-turn check. The pane half belongs to the <terminal> block, so
	# without iTerm2 the text says nothing about panes.
	# The same block opens with the delegation default: match the model and
	# effort to the task (a plain default with its two cases, not a MUST).
	[[ "$ctx" == *$'</biome>\n\n<subagents>\nGive each subagent the model and effort its task needs, where you can set'* ]]
	[[ "$ctx" == *"Sonnet at medium effort is often enough for development from a"* ]]
	[[ "$ctx" == *"use a higher model such as Opus for reviews and for harder"* ]]
	[[ "$ctx" == *$'loosely defined problems.\n\nYou MUST prune the subagents you spawn'* ]]
	[[ "$ctx" == *"hard for"* ]]
	[[ "$ctx" == *"the user to follow and waste tokens"* ]]
	[[ "$ctx" == *"The moment a subagent reports, decide"* ]]
	[[ "$ctx" == *"If not, shut it down then, not at the end of the"* ]]
	[[ "$ctx" == *"Before you end a turn, check that no finished subagent"* ]]
	[[ "$ctx" != *"pane"* ]]
	# Builds belong to the effected kit's plugin now: the build and tsdoc
	# skills, the tsdoctor agent and the tsdoc-diagnostics monitor are gone.
	[[ "$ctx" == *"two domain agents"* ]]
	[[ "$ctx" == *"changeset-manager, turborepo — scope"* ]]
	[[ "$ctx" != *"tsdoctor"* ]]
	[[ "$ctx" != *"tsdoc-diagnostics"* ]]
	[[ "$ctx" != *"/silk:build"* ]]
	[[ "$ctx" != *"/silk:tsdoc"* ]]
	[[ "$ctx" != *"issues.json"* ]]
	# The MCP prefix is the host's own (hook_tool_prefix savvy-mcp); the monitors
	# and the it2 skill are named only where the build ships them (hook_has),
	# which is Claude Code only.
	if [ "$SILK_TARGET" = claude ]; then
		[[ "$ctx" == *'prefix="mcp__plugin_silk_savvy-mcp__"'* ]]
		[[ "$ctx" == *"dogfood-mail"* ]]
		[[ "$ctx" == *"gitmodules-drift"* ]]
		# The it2 skill is named only inside the <terminal> block, which this
		# envelope (no iTerm2) does not get. The it2 tests below cover it.
		[[ "$ctx" != *"it2"* ]]
	else
		[[ "$ctx" == *'prefix="savvy-mcp-"'* ]]
		[[ "$ctx" != *"mcp__plugin_silk"* ]]
		[[ "$ctx" != *"monitors"* ]]
		[[ "$ctx" != *"it2"* ]]
	fi
	done
}

@test "writes no session state: no session-env file, CLAUDE_ENV_FILE untouched, no values file" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	printf '{"packageManager":"pnpm@9.0.0"}\n' > "${CLAUDE_PROJECT_DIR}/package.json"
	silkify "$CLAUDE_PROJECT_DIR"
	export CLAUDE_ENV_FILE="${SILK_TMP}/claude-env.sh"
	: > "$CLAUDE_ENV_FILE"
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	expect_event_name SessionStart
	[ -n "$(_context)" ]
	# The old hand-rolled export file and its CLAUDE_ENV_FILE copies are gone;
	# the generated runner owns both now.
	[ ! -e "${HOME}/.claude/session-env" ]
	[ ! -s "$CLAUDE_ENV_FILE" ]
	[ ! -e "${XDG_STATE_HOME}/pluginfinity/silk/session/sess-orient-1/env" ]
	done
}

# savvy-mcp cannot learn the project on Copilot: the server starts at the
# plugin root, the client offers no roots, and no variable names the project
# (pluginfinity's server_project_dir returns 1 there). Every tool takes an
# optional cwd, so the Copilot orientation tells the model to always pass it.
# On Claude Code the launcher reads CLAUDE_PROJECT_DIR, and the text must stay
# byte-identical to plugins/silk: the tool index ends on the schema line.
@test "savvy-mcp cwd: Copilot is told to always pass cwd; Claude text unchanged" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx
	ctx="$(_context)"
	if [ "$SILK_TARGET" = copilot ]; then
		[[ "$ctx" == *"ALWAYS pass cwd (the absolute path of the project root) to every savvy-mcp"* ]]
		[[ "$ctx" == *$'cannot\n  find the project on its own'* ]]
		[[ "$ctx" == *$'inspects the wrong tree.\n</mcp_tools>'* ]]
	else
		[[ "$ctx" != *"ALWAYS pass cwd"* ]]
		[[ "$ctx" == *$'repos_manage.\n</mcp_tools>'* ]]
	fi
	done
}

# The orientation describes a Silk workspace, so it goes out only in one: a
# project whose root package.json depends on @savvy-web/silk, or that has it
# installed. The plugin is enabled per user, not per project, and used to tell
# every project it was a Silk Suite workspace.
@test "a project that does not use @savvy-web/silk: silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_repo_project >/dev/null
	printf '{"name":"elsewhere","devDependencies":{"typescript":"^5.0.0"}}\n' > "${CLAUDE_PROJECT_DIR}/package.json"
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	assert_hook_noop
	done
}

@test "a project with no package.json: silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_repo_project >/dev/null
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	assert_hook_noop
	done
}

@test "@savvy-web/silk installed but not declared at the root: context emitted" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_repo_project >/dev/null
	mkdir -p "${CLAUDE_PROJECT_DIR}/node_modules/@savvy-web/silk"
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	[[ "$(_context)" == *"silk_capabilities"* ]]
	done
}

# A cwd that no longer exists (stale envelope, deleted worktree) cannot be
# recognised as a Silk workspace, so the hook stays silent.
@test "nonexistent project dir: silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json" "${SILK_TMP}/gone")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	assert_hook_noop
	done
}

@test "no session_id: still emits context" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	local envelope="${SILK_TMP}/no-sid.json"
	jq --arg d "$CLAUDE_PROJECT_DIR" 'del(.session_id) | .cwd = $d' \
		"${FIXTURES_DIR}/sessionstart.orientation.json" > "$envelope"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	expect_event_name SessionStart
	[[ "$(_context)" == *"silk_capabilities"* ]]
	done
}

@test "malformed JSON input: no-op (fails open)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	silk_run_stdin "$HOOK" 'not json'
	[ "$status" -eq 0 ]
	[ "$output" = "{}" ]
	done
}

# Two gates. The <subagents> pruning rule prints whenever the orientation
# prints at all (any host, any terminal). The it2 pane-orchestration gate
# (savvy-web/systems, 2026-07-21 design) is narrower:
# TERMINAL_BLOCK renders only when TERM_PROGRAM/LC_TERMINAL say iTerm2 AND
# `it2` is on PATH, and it alone carries the pane half of the rule. No it2 subprocess runs anywhere in the hook or these
# tests — a stub is enough since only `command -v it2` is exercised.

# path_without_it2 — echo $PATH with every component that contains an `it2`
# executable stripped, so the "it2 absent" scenario stays honest even on a
# dev machine that happens to have a real it2 installed (e.g. via `go
# install`), rather than depending on a hardcoded, environment-specific path.
path_without_it2() {
	local dir out=""
	local IFS=':'
	local -a dirs
	read -ra dirs <<< "$PATH"
	for dir in "${dirs[@]}"; do
		[ -x "${dir}/it2" ] && continue
		out="${out:+${out}:}${dir}"
	done
	printf '%s' "$out"
}

@test "it2 gate holds (TERM_PROGRAM=iTerm.app + stubbed it2): proactive terminal block present" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	use_stub_bin
	write_stub it2 <<'STUB'
#!/bin/sh
exit 0
STUB
	export TERM_PROGRAM=iTerm.app
	unset LC_TERMINAL
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	# The pruning rule does not depend on the terminal: both hosts get it.
	[[ "$ctx" == *"You MUST prune the subagents you spawn"* ]]
	# The it2 skill ships to Claude Code only, so the block, and with it every
	# word about panes, does too.
	if [ "$SILK_TARGET" != claude ]; then
		[[ "$ctx" != *"</terminal>"* ]]
		[[ "$ctx" != *"pane"* ]]
		[[ "$ctx" == *$'</subagents>\n\n<active_hooks>'* ]]
		continue
	fi
	[[ "$ctx" == *$'</subagents>\n\n<terminal>'* ]]
	[[ "$ctx" == *$'</terminal>\n\n<active_hooks>'* ]]
	[[ "$ctx" == *"Proactively orchestrate"* ]]
	# The pane half: the main agent owns the panes, closes one once its
	# subagent has shut down, closes the pane of a subagent that could not
	# acknowledge or never launched, and checks before ending a turn.
	[[ "$ctx" == *"You MUST keep the panes tidy yourself: never leave the user to close them."* ]]
	[[ "$ctx" == *"Once a subagent has shut down, close its pane."* ]]
	[[ "$ctx" == *"(it has no messaging tool), or whose launch failed,"* ]]
	[[ "$ctx" == *"still leaves a pane, and you close it."* ]]
	[[ "$ctx" == *"orphaned pane is left."* ]]
	[[ "$ctx" == *"/silk:it2 has the commands."* ]]
	done
}

@test "it2 gate holds via LC_TERMINAL=iTerm2 (TERM_PROGRAM unset)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	use_stub_bin
	write_stub it2 <<'STUB'
#!/bin/sh
exit 0
STUB
	unset TERM_PROGRAM
	export LC_TERMINAL=iTerm2
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	[[ "$ctx" == *"You MUST prune the subagents you spawn"* ]]
	if [ "$SILK_TARGET" = claude ]; then
		[[ "$ctx" == *"</terminal>"* ]]
		[[ "$ctx" == *"close its pane"* ]]
	else
		[[ "$ctx" != *"</terminal>"* ]]
		[[ "$ctx" != *"pane"* ]]
	fi
	done
}

@test "not in iTerm2 (TERM_PROGRAM unset): no terminal block, clean single blank line" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	unset TERM_PROGRAM LC_TERMINAL
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	# Assert against the CLOSING tag / body text, not the bare word "<terminal>"
	# — the always-on skill index mentions "<terminal>" in prose (pointing at
	# this gated block), so that substring alone is present in every case.
	[[ "$ctx" != *"</terminal>"* ]]
	[[ "$ctx" != *"Proactively orchestrate"* ]]
	# The pruning rule stays; only the pane half is gated on iTerm2.
	[[ "$ctx" == *"You MUST prune the subagents you spawn"* ]]
	[[ "$ctx" != *"pane"* ]]
	[[ "$ctx" == *$'</subagents>\n\n<active_hooks>'* ]]
	done
}

@test "TERM_PROGRAM set to something other than iTerm.app: no terminal block" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	export TERM_PROGRAM=vscode
	unset LC_TERMINAL
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	# Assert against the CLOSING tag / body text, not the bare word "<terminal>"
	# — the always-on skill index mentions "<terminal>" in prose (pointing at
	# this gated block), so that substring alone is present in every case.
	[[ "$ctx" != *"</terminal>"* ]]
	[[ "$ctx" != *"Proactively orchestrate"* ]]
	[[ "$ctx" == *"You MUST prune the subagents you spawn"* ]]
	[[ "$ctx" != *"pane"* ]]
	done
}

@test "in iTerm2 but it2 absent from PATH: no terminal block" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	export TERM_PROGRAM=iTerm.app
	unset LC_TERMINAL
	export PATH
	PATH="$(path_without_it2)"
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	# Assert against the CLOSING tag / body text, not the bare word "<terminal>"
	# — the always-on skill index mentions "<terminal>" in prose (pointing at
	# this gated block), so that substring alone is present in every case.
	[[ "$ctx" != *"</terminal>"* ]]
	[[ "$ctx" != *"Proactively orchestrate"* ]]
	[[ "$ctx" == *"You MUST prune the subagents you spawn"* ]]
	[[ "$ctx" != *"pane"* ]]
	done
}

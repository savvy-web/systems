#!/usr/bin/env bats
# __test__/session-start-orientation.bats
#
# Coverage for hooks/session-start/orientation.sh, the plugin's one
# session-start injection: on every source, one <silk_capabilities> block (what
# the plugin adds, the active guards). The fresh-session part (the code-quality
# contract and the commit CLI side-effect) is session-start-orientation-startup.bats.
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
	# One block, the plugin's only session-start injection (D11).
	[ "$(grep -c '<silk_capabilities>' <<<"$ctx")" -eq 1 ]
	[[ "$ctx" == *"biome_check"* ]]
	# commit-create and pr-body are not slash commands (user-invocable: false):
	# the text names them as skills to load, never as /silk:... commands.
	[[ "$ctx" != *"<skills>"* ]]
	[[ "$ctx" != *"/silk:commit-create"* ]]
	[[ "$ctx" != *"/silk:pr-body"* ]]
	[[ "$ctx" == *"load the commit-create skill"* ]]
	[[ "$ctx" == *"load the pr-body skill"* ]]
	[[ "$ctx" == *"earlier PRs are no template"* ]]
	# Every guard the plugin runs is named, the env-file guard included.
	[[ "$ctx" == *".env, .envrc and .dev.vars"* ]]
	[[ "$ctx" == *"writes"*".repos/**"* ]]
	# The Biome claim says what the guard catches, not "every route".
	[[ "$ctx" != *"any route"* ]]
	[[ "$ctx" == *"denies the direct Biome commands it"* ]]
	# No tier-1 shouting in the every-source block.
	[[ "$ctx" != *"MUST"* ]]
	[[ "$ctx" != *"EXTREMELY_IMPORTANT"* ]]
	# Pruning stays, the generic model-choice advice is gone.
	[[ "$ctx" == *"Shut down a subagent you spawned once it has reported"* ]]
	[[ "$ctx" != *"Sonnet"* ]]
	[[ "$ctx" != *"pane"* ]]
	# A resume or compact (no source here) gets no startup part.
	[[ "$ctx" != *"code_quality_lint_rules"* ]]
	# The whole block stays small: it re-fires on every resume and compact.
	# It measured 2753 (Claude Code) and 2767 (Copilot) before D11 merged the
	# two injections; now 1842 and 2089, the Copilot cwd note included.
	[ "${#ctx}" -lt 2200 ]
	[[ "$ctx" == *"changeset-manager and turborepo agents"* ]]
	[[ "$ctx" != *"tsdoctor"* ]]
	[[ "$ctx" != *"issues.json"* ]]
	if [ "$SILK_TARGET" = claude ]; then
		# The tool list goes out only as the Copilot cwd note.
		[[ "$ctx" != *"workspace_info"* ]]
		[[ "$ctx" != *"<mcp_cwd>"* ]]
		[[ "$ctx" == *"dogfood-mail"* ]]
		[[ "$ctx" == *"gitmodules-drift"* ]]
		[[ "$ctx" != *"it2"* ]]
	else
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
# plugin root, the client offers no roots, and no variable names the project.
# Every tool takes an optional cwd, so the Copilot block tells the model to
# pass it and names each tool, under the host's prefix. Claude Code gets
# neither the note nor a tool list.
@test "savvy-mcp cwd: Copilot is told to pass cwd to every tool; Claude gets no list" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.orientation.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx tool
	ctx="$(_context)"
	if [ "$SILK_TARGET" = copilot ]; then
		[[ "$ctx" == *"<mcp_cwd>"* ]]
		[[ "$ctx" == *"Pass cwd, the absolute path of the project root, to every savvy-mcp tool"* ]]
		[[ "$ctx" == *"(savvy-mcp-workspace_info,"* ]]
		for tool in workspace_info turbo_inspect biome_check changeset_inspect changeset_validate \
			changeset_preview changeset_deps_detect changeset_deps_regen repos_inspect repos_manage; do
			[[ "$ctx" == *"$tool"* ]]
		done
		[[ "$ctx" == *"inspects the wrong tree."* ]]
	else
		[[ "$ctx" != *"Pass cwd"* ]]
		[[ "$ctx" != *"repos_manage)"* ]]
	fi
	done
}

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
	[[ "$ctx" == *"Shut down a subagent you spawned"* ]]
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
	[[ "$ctx" == *"split pane with a badge"* ]]
	# The pane half: the main agent closes a pane once its subagent has shut
	# down or failed to launch, and checks before ending a turn.
	[[ "$ctx" == *"Close a pane once its subagent shuts down or fails to launch"* ]]
	[[ "$ctx" == *"orphaned panes before you end a turn"* ]]
	[[ "$ctx" == *"the it2 skill has the rules"* ]]
	[[ "$ctx" != *"MUST"* ]]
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
	[[ "$ctx" == *"Shut down a subagent you spawned"* ]]
	if [ "$SILK_TARGET" = claude ]; then
		[[ "$ctx" == *"</terminal>"* ]]
		[[ "$ctx" == *"Close a pane"* ]]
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
	[[ "$ctx" != *"split pane"* ]]
	# The pruning rule stays; only the pane half is gated on iTerm2.
	[[ "$ctx" == *"Shut down a subagent you spawned"* ]]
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
	[[ "$ctx" != *"split pane"* ]]
	[[ "$ctx" == *"Shut down a subagent you spawned"* ]]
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
	[[ "$ctx" != *"split pane"* ]]
	[[ "$ctx" == *"Shut down a subagent you spawned"* ]]
	[[ "$ctx" != *"pane"* ]]
	done
}

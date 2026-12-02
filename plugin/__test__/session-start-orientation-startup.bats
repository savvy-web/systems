#!/usr/bin/env bats
# __test__/session-start-orientation-startup.bats
#
# Coverage for the fresh-session part of hooks/session-start/orientation.sh
# (source startup, or new on Copilot): run the `savvy commit hook
# session-start` side-effect (stdout discarded) and append the code-quality
# contract to the one <silk_capabilities> block. This used to be its own hook,
# startup-only.sh, and its own injection (D11 merged the two).
#
# Project-dir resolution goes through the library's hook_project_dir:
# envelope .cwd walked up to its .git first, then CLAUDE_PROJECT_DIR, then $PWD.
#
# A malformed body is read as {}: it has no source, so it gets the every-source
# block without the startup part.
#
# The context-emitting path pins the runner to npm and stubs `npx` so the real
# savvy CLI is never invoked.

load common

HOOK="hooks/session-start/orientation.sh"

silk_file_setup() {
	common_setup
}

# with_lint_staged_config <dir> — give <dir> the lint-staged config whose path
# the context names when it exists.
with_lint_staged_config() {
	mkdir -p "$1/lib/configs"
	printf 'export default {};\n' >"$1/lib/configs/lint-staged.config.ts"
}

stub_ok_npx() {
	force_npm_runner
	use_stub_bin
	write_stub npx <<'STUB'
#!/usr/bin/env bash
exit 0
STUB
}

# hook_project_dir never comes back empty: with no cwd and no
# CLAUDE_PROJECT_DIR it falls back to $PWD. That directory is not a Silk
# workspace here, so the hook stays silent. Neither host sends a SessionStart
# without cwd.
@test "no cwd and no CLAUDE_PROJECT_DIR: silent (nothing to recognise as a Silk workspace)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	# common_setup already unset CLAUDE_PROJECT_DIR / SILK_PROJECT_DIR.
	stub_ok_npx
	local envelope
	envelope="$(envelope_without_cwd "${FIXTURES_DIR}/sessionstart.startup.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	assert_hook_noop
	done
}

# The plugin is enabled per user, so this hook runs in every project. The
# lint rules and the lint-staged pipeline it describes are silk's, so it says
# nothing, and runs no `savvy` side effect, outside a Silk workspace.
@test "a project that does not use @savvy-web/silk: silent, and the savvy side effect does not run" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_repo_project >/dev/null
	printf '{"name":"elsewhere"}\n' > "${CLAUDE_PROJECT_DIR}/package.json"
	force_npm_runner
	use_stub_bin
	write_stub npx <<STUB
#!/usr/bin/env bash
echo ran >> "${SILK_TMP}/npx-ran"
exit 0
STUB
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	assert_hook_noop
	[ ! -e "${SILK_TMP}/npx-ran" ]
	done
}

@test "the lint rules are plain, not tier 1, and the one block stays small" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	stub_ok_npx
	local envelope ctx
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	ctx="$(_context)"
	[[ "$ctx" == *"<code_quality_lint_rules>"* ]]
	[[ "$ctx" != *"EXTREMELY_IMPORTANT"* ]]
	[[ "$ctx" != *"MUST"* ]]
	# The every-source block plus the startup part, in one injection.
	[ "$(grep -c '<silk_capabilities>' <<<"$ctx")" -eq 1 ]
	# 4760 on Claude Code and 4989 on Copilot; the two injections it replaced
	# came to about 6300.
	[ "${#ctx}" -lt 5200 ]
	done
}

# A consumer repository may have no lint-staged config at that path and no
# typecheck or lint:md script. The context names each only where it exists.
@test "names only the scripts and the lint-staged config the project has" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	stub_ok_npx
	local envelope ctx
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json")"
	silk_run "$HOOK" "${envelope}"
	ctx="$(_context)"
	[[ "$ctx" == *"run lint:fix"* ]]
	[[ "$ctx" != *"typecheck"* ]]
	[[ "$ctx" != *"lint:md"* ]]
	[[ "$ctx" != *"lint-staged.config.ts"* ]]
	# Now with all three.
	with_lint_staged_config "$CLAUDE_PROJECT_DIR"
	jq '.scripts = {typecheck: "turbo run types:check", "lint:md": "markdownlint-cli2", "lint:md:fix": "markdownlint-cli2 --fix"}' \
		"${CLAUDE_PROJECT_DIR}/package.json" > "${CLAUDE_PROJECT_DIR}/package.json.tmp"
	mv "${CLAUDE_PROJECT_DIR}/package.json.tmp" "${CLAUDE_PROJECT_DIR}/package.json"
	silk_run "$HOOK" "${envelope}"
	ctx="$(_context)"
	[[ "$ctx" == *"run typecheck"* ]]
	[[ "$ctx" == *"run lint:md"* ]]
	[[ "$ctx" == *"${CLAUDE_PROJECT_DIR}/lib/configs/lint-staged.config.ts"* ]]
	done
}

@test "with a project dir: emits the code-quality orientation context" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	with_lint_staged_config "$CLAUDE_PROJECT_DIR"
	stub_ok_npx
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	expect_event_name SessionStart
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	[[ "$ctx" == *"silk_capabilities"* ]]
	[[ "$ctx" == *"useImportExtensions"* ]]
	[[ "$ctx" == *"pre_commit_pipeline"* ]]
	[[ "$ctx" == *"chmod -x"* ]]
	# The lint-staged config path is interpolated from the RESOLVED project dir,
	# not from CLAUDE_PROJECT_DIR directly.
	[[ "$ctx" == *"${CLAUDE_PROJECT_DIR}/lib/configs/lint-staged.config.ts"* ]]
	done
}

# savvy-web/systems#274: the envelope's cwd follows a git worktree. This hook
# used to hard-require CLAUDE_PROJECT_DIR while orientation.sh fell back to the
# envelope; both now resolve identically through hook_project_dir. The trees are
# real git repos/worktrees, so the cwd is walked up to the worktree root (a
# non-git cwd is taken as given: see the non-git test below).
@test "envelope cwd resolves the project dir even with CLAUDE_PROJECT_DIR unset" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local primary worktree
	primary="$(init_push_repo)"
	worktree="$(add_worktree "$primary" wt-startup)"
	silkify "$worktree"
	with_lint_staged_config "$worktree"
	unset CLAUDE_PROJECT_DIR
	stub_ok_npx
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json" "$worktree")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	[[ "$ctx" == *"${worktree}/lib/configs/lint-staged.config.ts"* ]]
	done
}

@test "envelope cwd outranks CLAUDE_PROJECT_DIR (worktree doctrine)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local primary worktree
	primary="$(init_push_repo)"
	worktree="$(add_worktree "$primary" wt-startup)"
	silkify "$worktree"
	with_lint_staged_config "$worktree"
	export CLAUDE_PROJECT_DIR="$primary"
	stub_ok_npx
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json" "$worktree")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	[[ "$ctx" == *"${worktree}/lib/configs/lint-staged.config.ts"* ]]
	[[ "$ctx" != *"${primary}/lib/configs/lint-staged.config.ts"* ]]
	done
}

# A cwd in a subdirectory of the worktree resolves to the worktree root.
@test "envelope cwd in a worktree subdirectory resolves to the worktree root" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local primary worktree
	primary="$(init_push_repo)"
	worktree="$(add_worktree "$primary" wt-startup)"
	silkify "$worktree"
	with_lint_staged_config "$worktree"
	mkdir -p "${worktree}/packages/a"
	export CLAUDE_PROJECT_DIR="$primary"
	stub_ok_npx
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json" "${worktree}/packages/a")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	[[ "$(_context)" == *"${worktree}/lib/configs/lint-staged.config.ts"* ]]
	done
}

# plugins/silk resolved a non-git cwd as given, ahead of CLAUDE_PROJECT_DIR
# (#274); since pluginfinity round 2 hook_project_dir does too, on both hosts.
@test "non-git envelope cwd outranks CLAUDE_PROJECT_DIR (plugins/silk contract)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local primary="${SILK_TMP}/primary" plain="${SILK_TMP}/plain"
	mkdir -p "$primary" "$plain"
	silkify "$plain"
	with_lint_staged_config "$plain"
	export CLAUDE_PROJECT_DIR="$primary"
	stub_ok_npx
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json" "$plain")"
	silk_run "$HOOK" "${envelope}"
	[[ "$(_context)" == *"${plain}/lib/configs/lint-staged.config.ts"* ]]
	done
}

@test "pnpm project: the runner strings in the context resolve to pnpm exec" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	export CLAUDE_PROJECT_DIR="${SILK_TMP}/pnpm-proj"
	mkdir -p "$CLAUDE_PROJECT_DIR"
	git -C "$CLAUDE_PROJECT_DIR" init -q -b main
	printf '{"packageManager":"pnpm@9.0.0","scripts":{"typecheck":"turbo run types:check"}}\n' > "${CLAUDE_PROJECT_DIR}/package.json"
	silkify "$CLAUDE_PROJECT_DIR"
	use_stub_bin
	write_stub pnpm <<'STUB'
#!/usr/bin/env bash
exit 0
STUB
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	local ctx
	ctx="$(jq -r '(.hookSpecificOutput.additionalContext // .additionalContext)' <<< "$output")"
	[[ "$ctx" == *"pnpm run lint"* ]]
	[[ "$ctx" == *"pnpm run lint:fix"* ]]
	[[ "$ctx" == *"pnpm run lint:fix:unsafe"* ]]
	[[ "$ctx" != *"pnpm exec biome"* ]]
	[[ "$ctx" == *"pnpm run typecheck"* ]]
	done
}

@test "side-effect CLI failure does not block: context still emitted" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	force_npm_runner
	use_stub_bin
	write_stub npx <<'STUB'
#!/usr/bin/env bash
echo 'session-start side effect exploded' >&2
exit 1
STUB
	local envelope
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json")"
	silk_run "$HOOK" "${envelope}"
	[ "$status" -eq 0 ]
	expect_event_name SessionStart
	done
}

# plugins/silk emitted the code-quality context for a malformed body; that is
# restored. The library reads the body as {}, and hook_event takes the event
# from PLUGINFINITY_EVENT, which the build now sets on every entry of both hosts.
@test "malformed body: the every-source block, no startup part, where the project is known" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	stub_ok_npx
	silk_run_stdin "$HOOK" 'not json at all' SessionStart
	[ "$status" -eq 0 ]
	# Copilot names the project only in the payload's cwd, so a body it cannot
	# read leaves the hook at the plugin root, which is no Silk workspace.
	if [ "$SILK_TARGET" = copilot ]; then assert_hook_noop; continue; fi
	expect_event_name SessionStart
	[[ "$(_context)" == *"silk_capabilities"* ]]
	[[ "$(_context)" != *"useImportExtensions"* ]]
	done
}

# Without PLUGINFINITY_EVENT (a hand run, or a pre-0.3.0 entry) a malformed body
# names no event, so hook_context cannot answer and the hook stays silent.
@test "malformed body, no PLUGINFINITY_EVENT: no-op" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	stub_ok_npx
	silk_run_stdin "$HOOK" 'not json at all'
	[ "$status" -eq 0 ]
	assert_hook_noop
	done
}

# A CLI that hangs must not make the harness kill the hook: the watchdog kills
# the side-effect (the runner's whole process group) and the block still goes out.
@test "a hanging savvy side-effect is killed by the watchdog and the block is still emitted" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_silk_project >/dev/null
	force_npm_runner
	use_stub_bin
	write_stub npx <<'STUB'
#!/usr/bin/env bash
sleep 30
STUB
	export SILK_COMMIT_SESSION_START_TIMEOUT=1
	local envelope ctx start elapsed
	envelope="$(envelope_with_cwd "${FIXTURES_DIR}/sessionstart.startup.json")"
	start=$SECONDS
	silk_run "$HOOK" "${envelope}"
	elapsed=$((SECONDS - start))
	unset SILK_COMMIT_SESSION_START_TIMEOUT
	[ "$status" -eq 0 ]
	[ "$elapsed" -lt 8 ]
	ctx="$(_context)"
	[[ "$ctx" == *"<silk_capabilities>"* ]]
	[[ "$ctx" == *"<code_quality_lint_rules>"* ]]
	done
}

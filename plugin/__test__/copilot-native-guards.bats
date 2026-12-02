#!/usr/bin/env bats
# __test__/copilot-native-guards.bats
#
# Every fail-closed guard, fed the payload Copilot CLI sends natively: camelCase
# keys, the tool under its Copilot name (`bash`, `edit`, `create`) and its
# arguments as a JSON string in `toolArgs`, with Copilot's own argument names
# (`path`, not `file_path`). The other suites use Claude-shaped fixtures, so a
# guard comparing tool_name to `Bash` or `Write` would pass them all and still
# exit silently on Copilot. Each guard compares through silk_tool_is, and
# each case here must still deny. Copilot only.

load common

# _native <toolName> <toolArgs-object-json> — a Copilot-native PreToolUse
# payload with cwd set to the test project; echoes its path.
_native() {
	local f="${SILK_TMP}/native-$RANDOM$RANDOM.json"
	jq -n --arg t "$1" --arg a "$2" --arg d "$CLAUDE_PROJECT_DIR" \
		'{sessionId: "copilot-native", timestamp: 1, cwd: $d, toolName: $t, toolArgs: $a}' >"$f"
	echo "$f"
}

_decision() { jq -r '(.hookSpecificOutput.permissionDecision // .permissionDecision) // empty' <<<"$output"; }

_copilot_project() {
	silk_setup copilot
	make_repo_project >/dev/null
}

@test "copilot native: biome-direct-deny denies bash biome" {
	_copilot_project
	silk_run hooks/pre-tool-use/biome-direct-deny.sh "$(_native bash '{"command":"npx @biomejs/biome check ."}')"
	[ "$status" -eq 0 ]
	[ "$(_decision)" = "deny" ]
}

@test "copilot native: repos-bash-guard denies a redirect into .repos" {
	_copilot_project
	mkdir -p "${CLAUDE_PROJECT_DIR}/.repos/effect"
	silk_run hooks/pre-tool-use/repos-bash-guard.sh "$(_native bash '{"command":"echo broken > .repos/effect/README.md"}')"
	[ "$status" -eq 0 ]
	[ "$(_decision)" = "deny" ]
}

@test "copilot native: repos-fs-guard denies edit and create under .repos" {
	_copilot_project
	local args
	args=$(jq -nc --arg p "${CLAUDE_PROJECT_DIR}/.repos/effect/README.md" '{path: $p, old_str: "a", new_str: "b"}')
	silk_run hooks/pre-tool-use/repos-fs-guard.sh "$(_native edit "$args")"
	[ "$status" -eq 0 ]
	[ "$(_decision)" = "deny" ]
	args=$(jq -nc --arg p "${CLAUDE_PROJECT_DIR}/.repos/effect/new.md" '{path: $p, file_text: "x"}')
	silk_run hooks/pre-tool-use/repos-fs-guard.sh "$(_native create "$args")"
	[ "$status" -eq 0 ]
	[ "$(_decision)" = "deny" ]
}

@test "copilot native: env-file-guard denies bash cat .env" {
	_copilot_project
	silk_run hooks/pre-tool-use/env-file-guard.sh "$(_native bash '{"command":"cat .env"}')" --matcher Bash
	[ "$status" -eq 0 ]
	[ "$(_decision)" = "deny" ]
}

@test "copilot native: dogfood-guard denies bash git push while a file: override is linked" {
	_copilot_project
	cat >"${CLAUDE_PROJECT_DIR}/pnpm-workspace.yaml" <<-'EOF'
		packages:
		  - "packages/*"
		overrides:
		  "@effected/glob": "file:../../spencerbeggs/effected/packages/glob/dist/prod/npm/pkg"
	EOF
	silk_run hooks/pre-tool-use/dogfood-guard.sh "$(_native bash '{"command":"git push origin feature"}')" --matcher Bash
	[ "$status" -eq 0 ]
	[ "$(_decision)" = "deny" ]
}

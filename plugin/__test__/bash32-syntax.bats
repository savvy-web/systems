#!/usr/bin/env bats
# __test__/bash32-syntax.bats
#
# Every built shell script must parse under the system bash. On macOS that is
# /bin/bash 3.2, and a host may start a hook with it whatever bash is first on
# the PATH this suite runs under (bats itself usually runs a newer one, so the
# other suites cannot see this).
#
# The known trap: bash before 4 misparses a heredoc nested inside a command
# substitution when its body holds an odd number of apostrophes, and fails the
# whole script with "unexpected EOF while looking for matching `''". One
# reworded sentence in a SessionStart context block is enough to trip it.
#
# `bash -n` only parses, so nothing here runs a hook. Where /bin/bash is
# already bash 4 or later the test still passes and proves less.

load common

@test "every built hook, launcher and script parses under /bin/bash" {
	[ -x /bin/bash ] || skip "no /bin/bash on this machine"
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	local f count=0 failed=0
	while IFS= read -r f; do
		count=$((count + 1))
		if ! /bin/bash -n "$f"; then
			echo "does not parse under /bin/bash: ${f#"$PLUGIN_DIR"/}"
			failed=1
		fi
	done < <(find "$PLUGIN_ROOT/hooks" "$PLUGIN_ROOT/bin" "$PLUGIN_ROOT/scripts" "$PLUGIN_ROOT/skills" \
		"$PLUGIN_ROOT/lib" -type f -name '*.sh' | sort)
	# Control: the walk found the scripts.
	[ "$count" -ge 20 ]
	[ "$failed" -eq 0 ]
	done
}

#!/usr/bin/env bats
# __test__/skill-changeset-delete.bats
#
# skills/changeset/scripts/delete.sh: the changeset-manager agent deletes
# through it instead of a bare `rm` (D10). It removes plain `.md` file names
# in the project's `.changeset/` directory and nothing else: a path with a
# slash or `..`, README.md, a non-.md name, a missing file or a symlink is
# skipped with a reason and exit 1.

load common

silk_file_setup() {
	common_setup
	make_repo_project >/dev/null
	mkdir -p "${CLAUDE_PROJECT_DIR}/.changeset"
	printf -- '---\n"a": patch\n---\n\n## Bug Fixes\n\nx\n' >"${CLAUDE_PROJECT_DIR}/.changeset/brave-lions.md"
	printf 'readme\n' >"${CLAUDE_PROJECT_DIR}/.changeset/README.md"
	printf 'outside\n' >"${CLAUDE_PROJECT_DIR}/keep.md"
	cd "$CLAUDE_PROJECT_DIR" || return 1
}

@test "deletes a named changeset, with or without the .changeset/ prefix" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	cp .changeset/brave-lions.md .changeset/calm-owls.md
	silk_script skills/changeset/scripts/delete.sh brave-lions.md .changeset/calm-owls.md
	[ "$status" -eq 0 ]
	[[ "$output" == *"deleted brave-lions.md"* ]]
	[[ "$output" == *"deleted calm-owls.md"* ]]
	[ ! -e .changeset/brave-lions.md ] && [ ! -e .changeset/calm-owls.md ]
	done
}

@test "refuses anything that is not a plain changeset name" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	ln -s ../keep.md .changeset/link.md
	local arg
	for arg in "../keep.md" ".changeset/../keep.md" "x/../../keep.md" README.md notes.txt missing.md link.md; do
		silk_script skills/changeset/scripts/delete.sh "$arg"
		[ "$status" -eq 1 ]
		[[ "$output" == "skipped "* ]] || {
			echo "not skipped: $arg" >&2
			return 1
		}
	done
	[ -e keep.md ] && [ -e .changeset/README.md ] && [ -L .changeset/link.md ]
	done
}

@test "one bad name does not stop the rest" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	silk_script skills/changeset/scripts/delete.sh ../keep.md brave-lions.md
	[ "$status" -eq 1 ]
	[[ "$output" == *"deleted brave-lions.md"* ]]
	[ -e keep.md ]
	done
}

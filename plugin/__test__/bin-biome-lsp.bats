#!/usr/bin/env bats
# __test__/bin-biome-lsp.bats
#
# bin/biome-lsp.sh resolution order (D14): the project-local
# node_modules/.bin/biome first, then a global `biome` on PATH, else exit 127
# with an install hint. Both targets, run the way Claude Code starts an LSP
# server: in the project, with CLAUDE_PROJECT_DIR set.

load common

silk_file_setup() {
	use_stub_bin
	PROJ="${SILK_TMP}/project"
	mkdir -p "$PROJ/.git"
}

_launch() {
	local root="$PLUGIN_DIR/builds/$SILK_TARGET"
	# shellcheck disable=SC2086
	run ${LSP_EXPECT:-} --separate-stderr env -i PATH="$PATH" HOME="$HOME" CLAUDE_PROJECT_DIR="$PROJ" \
		PLUGINFINITY_HOST="$SILK_TARGET" PLUGINFINITY_PLUGIN=silk PLUGINFINITY_LIB="$root/lib/pluginfinity" \
		sh -c 'cd "$1" && shift && exec sh "$@"' _ "$PROJ" "$root/bin/biome-lsp.sh" "$@"
}

_global_biome() {
	write_stub biome <<'STUB'
#!/usr/bin/env bash
echo "GLOBAL argv=[$*]"
STUB
}

_local_biome() {
	mkdir -p "$PROJ/node_modules/.bin"
	printf '#!/usr/bin/env bash\necho "LOCAL argv=[$*]"\n' >"$PROJ/node_modules/.bin/biome"
	chmod +x "$PROJ/node_modules/.bin/biome"
}

@test "project-local biome wins over a global one" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_global_biome
	_local_biome
	_launch --x
	[ "$status" -eq 0 ]
	[ "$output" = "LOCAL argv=[lsp-proxy --x]" ]
	done
}

@test "no project-local biome: the global one runs" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	_global_biome
	_launch
	[ "$status" -eq 0 ]
	[ "$output" = "GLOBAL argv=[lsp-proxy]" ]
	done
}

@test "neither: exit 127 with an install hint" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	# PATH holds only the stub dir plus system dirs with no biome.
	local p="" d
	local IFS=':'
	for d in $PATH; do [ -x "$d/biome" ] || p="${p:+$p:}$d"; done
	PATH="$p" LSP_EXPECT=-127 _launch
	[ "$status" -eq 127 ]
	[[ "$stderr" == *"devDependency"* ]]
	done
}

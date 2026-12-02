#!/usr/bin/env sh
# Launch the Biome language server for the Claude Code LSP integration.
#
# Resolution order:
#   1. Project-local node_modules/.bin/biome (walk up from the project dir):
#      the version the project pins, which reads its config the way the
#      project's lint scripts do.
#   2. Global `biome` on PATH, for a project that does not install Biome.
#   3. Neither -> actionable error on stderr, non-zero exit.
#
# Written on pluginfinity's server library: server_project_dir is
# CLAUDE_PROJECT_DIR on Claude Code, and the git root Copilot starts an LSP
# server in otherwise.
set -eu
# shellcheck source=../lib/pluginfinity/server.sh
. "$PLUGINFINITY_LIB/server.sh"

# 1. Project-local: walk up for node_modules/.bin/biome.
dir=$(server_project_dir) || dir=$(pwd)
while [ -n "$dir" ] && [ "$dir" != "/" ]; do
	if [ -x "$dir/node_modules/.bin/biome" ]; then
		exec "$dir/node_modules/.bin/biome" lsp-proxy "$@"
	fi
	dir=$(dirname "$dir")
done

# 2. Global biome on PATH.
if command -v biome >/dev/null 2>&1; then
	exec biome lsp-proxy "$@"
fi

# 3. Not found.
echo "biome-lsp: Biome not found. Add @biomejs/biome as a devDependency so node_modules/.bin/biome exists, or install it globally ('brew install biome' or 'npm i -g @biomejs/biome')." >&2
exit 127

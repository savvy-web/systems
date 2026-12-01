#!/usr/bin/env bash
set -euo pipefail

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

hook_require_input
TOOL=$(hook_input tool_name)
[ -z "$TOOL" ] && exit 0

# silk_mcp_split reads the server and the op from the tool name: a server the
# user configured (mcp__gitkraken__*, mcp__github-<scope>__*) or one a plugin
# installed (mcp__plugin_<plugin>_gitkraken__*). gk, gitkraken and GitKraken
# all feed safe-mcp-gk-ops.txt.
silk_mcp_split "$TOOL" || exit 0
SERVER="$SILK_MCP_SERVER"
OP="$SILK_MCP_OP"

ALLOW="${SILK_HOOK_LIB}/safe-mcp-${SERVER}-ops.txt"
if [ ! -f "$ALLOW" ]; then exit 0; fi

# Strip comments / blanks and match the op against the allow-list as a
# whole-line fixed string.
if grep -vE '^[[:space:]]*(#|$)' "$ALLOW" | grep -Fxq "$OP"; then
  hook_allow "auto-allowed MCP tool: $TOOL"
fi
exit 0

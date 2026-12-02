#!/usr/bin/env bash
# delete.sh — remove pending changeset files, and nothing else.
# Bundled with the `changeset` skill; the changeset-manager agent runs it in
# place of a bare `rm`, whose permission rule (`Bash(rm .changeset/*)`) also
# matched `rm .changeset/x ../../y`.
#
# Usage: delete.sh <name>.md [<name>.md ...]
#
# Each argument is a file NAME in the project's .changeset/ directory: no
# slash, no `..`, ending in .md, and never README.md. The script resolves the
# project from the caller's working directory, deletes each named file that
# exists, and prints one line per argument: `deleted <name>` or
# `skipped <name>: <reason>`.
#
# Exit code: 0 when every argument was deleted, 1 when any was skipped.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PLUGIN_ROOT="${CLAUDE_PLUGIN_ROOT:-$(cd "${SCRIPT_DIR}/../../.." && pwd)}"
# shellcheck source=../../../hooks/lib/silk/resolve-cli-project-dir.sh
. "${PLUGIN_ROOT}/hooks/lib/silk/resolve-cli-project-dir.sh"

_pf_log_dir="${PLUGIN_ROOT}/lib/pluginfinity"
# shellcheck source=../../../lib/pluginfinity/log.sh
. "${_pf_log_dir}/log.sh" 2>/dev/null || {
	script_log() { :; }
}

if [ "$#" -eq 0 ]; then
	echo "usage: delete.sh <name>.md [<name>.md ...]" >&2
	exit 1
fi

PROJECT_DIR=$(resolve_cli_project_dir) || exit 1
DIR="${PROJECT_DIR}/.changeset"
if [ ! -d "$DIR" ]; then
	echo "ERROR: no .changeset/ directory in ${PROJECT_DIR}" >&2
	exit 1
fi

status=0
for name in "$@"; do
	# A caller may pass `.changeset/<name>.md`; take the name.
	name="${name#./}"
	name="${name#.changeset/}"
	reason=""
	case "$name" in
		*/* | *..*) reason="not a plain file name" ;;
		README.md) reason="README.md is not a changeset" ;;
		*.md) ;;
		*) reason="not a .md file" ;;
	esac
	if [ -z "$reason" ] && [ ! -f "${DIR}/${name}" ]; then
		reason="no such changeset"
	fi
	if [ -z "$reason" ] && [ -L "${DIR}/${name}" ]; then
		reason="a symbolic link"
	fi
	if [ -n "$reason" ]; then
		echo "skipped ${name}: ${reason}"
		script_log "delete.sh skipped ${name}: ${reason}"
		status=1
		continue
	fi
	if rm -f -- "${DIR}/${name}"; then
		echo "deleted ${name}"
	else
		echo "skipped ${name}: rm failed"
		status=1
	fi
done
exit "$status"

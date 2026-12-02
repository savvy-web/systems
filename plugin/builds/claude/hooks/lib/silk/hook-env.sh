# shellcheck shell=bash
# hook-env.sh — silk's own hook helpers, layered on the pluginfinity hook
# library. Source it from a hook script AFTER the library:
#
#   . "$(dirname "$0")/../lib/pluginfinity/hook.sh"
#   . "$(dirname "$0")/../lib/silk/hook-env.sh"
#
# The library owns stdin, the response, the EXIT trap, input validation
# (hook_require_input), project-dir resolution (hook_project_dir,
# hook_cd_project, hook_session_dir) and relaying a Claude-shaped response
# (hook_envelope, hook_relay). Everything here is plugin logic the library has
# no opinion on: package-manager detection and the `savvy` CLI runner.
#
# Project dir (savvy-web/systems#274): hooks use hook_project_dir, which reads
# an absolute input cwd first (walked up to the nearest .git, so a worktree's
# .git file counts; a cwd with none is taken as given) and only then
# CLAUDE_PROJECT_DIR. It never answers empty, so no hook has a "no project"
# branch. CLAUDE_PROJECT_DIR is pinned to
# the PRIMARY checkout for the whole session and does not follow a worktree, so
# a hook reasoning about git state must never prefer it; hook_session_dir is
# the one that does, for the rare hook that wants the session's checkout.

# Directory holding silk's own helpers (this file's directory).
SILK_HOOK_LIB="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# detect_package_manager <project-dir> — echo pnpm | yarn | bun | npm.
#
# Resolution order, first hit wins:
#   1. package.json devEngines.packageManager.name (first entry when an array),
#      then the legacy "packageManager" field (the corepack declaration).
#   2. A lockfile: pnpm-lock.yaml, then yarn.lock, then bun.lock.
#   3. npm.
#
# FAILS OPEN TO npm at every step. scripts/env-setup.sh prints what this
# returns as the SILK_PACKAGE_MANAGER session variable, and readers that see it
# empty (the config default) call it themselves.
detect_package_manager() {
	local root="${1:-}"

	if [ -z "$root" ] || [ ! -d "$root" ]; then
		printf 'npm'
		return
	fi

	if [ -f "${root}/package.json" ]; then
		local pm
		pm=$(jq -r '(.devEngines.packageManager | if type == "array" then .[0] else . end | .name?) // .packageManager // empty' "${root}/package.json" 2>/dev/null | cut -d'@' -f1 || true)
		if [ -n "$pm" ]; then
			printf '%s' "$pm"
			return
		fi
	fi

	if [ -f "${root}/pnpm-lock.yaml" ]; then
		printf 'pnpm'
	elif [ -f "${root}/yarn.lock" ]; then
		printf 'yarn'
	elif [ -f "${root}/bun.lock" ]; then
		printf 'bun'
	else
		printf 'npm'
	fi
}

# package_manager_exec <package-manager> — echo the runner prefix that invokes a
# workspace-local binary with that package manager. Unknown or empty input
# falls open to the npm form.
package_manager_exec() {
	case "${1:-}" in
		pnpm) printf 'pnpm exec' ;;
		yarn) printf 'yarn exec' ;;
		bun) printf 'bunx' ;;
		*) printf 'npx --no --' ;;
	esac
}

# silk_mcp_needs_cwd — 0 when savvy-mcp cannot learn the project on this host,
# so every tool call must pass the project as `cwd`; 1 when it can.
#
# Answered by the library's `hook_supports server-project`, the hook-side twin
# of server_project_dir: Claude Code gives an MCP server CLAUDE_PROJECT_DIR and
# roots; Copilot starts it at the plugin root with neither (measured
# 2026-10-07).
silk_mcp_needs_cwd() {
	! hook_supports server-project
}

# silk_cli_runner — echo the runner prefix for the `savvy` CLI, detected from
# hook_project_dir (the tool call's tree, worktree-correct).
silk_cli_runner() {
	package_manager_exec "$(detect_package_manager "$(hook_project_dir)")"
}

# silk_mcp_split <tool_name> — split a GitKraken or GitHub MCP tool name into
# SILK_MCP_SERVER (gk | github) and SILK_MCP_OP. Returns 1, with both empty,
# for any other tool.
#
# One parser for the three hooks on the MCP matcher (commit-mcp.sh,
# repos-mcp-guard.sh, dogfood-guard.sh), so they cannot disagree about which
# tools they cover. The shapes it reads:
#
#   mcp__<server>__<op>                    a server the user configured
#   mcp__plugin_<plugin>_<server>__<op>    a server a plugin installed (Claude
#                                          Code names silk's own tools
#                                          mcp__plugin_silk_savvy-mcp__<tool>)
#
# <server> is gk, gitkraken or GitKraken (all "gk"), or github / github-<scope>
# ("github"). The op is the text after the LAST `__`, so a scope or a plugin
# name never leaks into it. The config's matcher must stay a superset of this.
silk_mcp_split() {
	local tool="${1:-}" server
	SILK_MCP_SERVER=""
	SILK_MCP_OP=""
	case "$tool" in
		mcp__*__?*) ;;
		*) return 1 ;;
	esac
	server="${tool#mcp__}"
	server="${server%__*}"
	case "$server" in
		gk | gitkraken | GitKraken | plugin_*_gk | plugin_*_gitkraken | plugin_*_GitKraken)
			SILK_MCP_SERVER="gk"
			;;
		github | github-[!_]* | plugin_*_github | plugin_*_github-[!_]*)
			SILK_MCP_SERVER="github"
			;;
		*) return 1 ;;
	esac
	SILK_MCP_OP="${tool##*__}"
}

# silk_is_workspace <project-dir> — 0 when the project uses @savvy-web/silk,
# 1 otherwise.
#
# The plugin is enabled per user, so its SessionStart hooks run in every
# project. The one that describes a Silk workspace (orientation.sh) calls
# this first and stays silent elsewhere, the way
# repos-orientation.sh stays silent without a .repos/config.json.
#
# A Silk workspace is a project with @savvy-web/silk installed at its root, or
# whose root package.json names it (as a dependency of any kind, or as its own
# name: the package's own repository). The manifest check covers a fresh clone
# and a new git worktree, which have no node_modules yet. A monorepo that
# declares silk only in a sub-package is seen once it is installed.
silk_is_workspace() {
	local root="${1:-}"
	if [ -z "$root" ] || [ ! -d "$root" ]; then
		return 1
	fi
	if [ -e "${root}/node_modules/@savvy-web/silk" ]; then
		return 0
	fi
	if [ ! -f "${root}/package.json" ]; then
		return 1
	fi
	jq -e '
		(.name == "@savvy-web/silk")
		or ([.dependencies, .devDependencies, .peerDependencies, .optionalDependencies]
			| map(select(type == "object") | has("@savvy-web/silk")) | any)
	' "${root}/package.json" >/dev/null 2>&1
}

# silk_claim_call <name> — 0 for the first run of <name> on this tool call,
# 1 for any later run of it on the same call.
#
# A script registered under several `if` entries can be started more than once
# for one tool call, when the command matches more than one of them (Claude
# Code keys its handler dedupe on the `if` too). A hook that answers with
# advice calls this before its work, so the advice is given once.
#
# Keyed on the envelope's tool_use_id, under silk_marker_dir, the session
# directory the other once-only markers use. The claim is an exclusive create, so two runs started
# together cannot both win. With no tool_use_id, or a directory it cannot
# write, it answers 0: running twice is better than not running.
silk_claim_call() {
	local name="${1:-hook}" id dir
	id=$(hook_input tool_use_id)
	[ -n "$id" ] || return 0
	# Untrusted envelope input that becomes a path segment.
	case "$id" in *[!A-Za-z0-9_-]*) return 0 ;; esac
	dir=$(silk_marker_dir "$(hook_input session_id)")
	mkdir -p "$dir" 2>/dev/null || return 0
	# A claim is only needed while the duplicate runs of one call overlap, so
	# claims older than an hour are removed as this one is made.
	find "$dir" -maxdepth 1 -type f -name "${name}.*" -mmin +60 -exec rm -f {} + 2>/dev/null || true
	if (set -C; : >"${dir}/${name}.${id}") 2>/dev/null; then
		return 0
	fi
	# Lost the race, or the file could not be made at all.
	[ -e "${dir}/${name}.${id}" ] && return 1
	return 0
}

# silk_tool_is <tool_name> <claude-name...> — 0 when <tool_name> is one of the
# names, in Claude Code's spelling or the running host's (hook_tool_name:
# `bash`, `edit`, `create` on Copilot). Every guard compares through this, so
# a host that sends its own spelling cannot make a fail-closed guard exit
# silently.
silk_tool_is() {
	local tool="$1" n host
	shift
	[ -n "$tool" ] || return 1
	for n in "$@"; do
		[ "$tool" = "$n" ] && return 0
		if host=$(hook_tool_name "$n" 2>/dev/null); then
			[ -n "$host" ] && [ "$tool" = "$host" ] && return 0
		fi
	done
	return 1
}

# silk_normalize_path <abs-path> — fold ".", ".." and empty segments; sets
# _NORM. String-based, so an empty path is safe under `set -u`. A path guard
# normalizes before it compares, so `<repo>/packages/../.repos/x` is
# `<repo>/.repos/x`.
silk_normalize_path() {
	local rest="$1" seg out=""
	while [ -n "$rest" ]; do
		seg="${rest%%/*}"
		if [ "$seg" = "$rest" ]; then rest=""; else rest="${rest#*/}"; fi
		case "$seg" in
			"" | .) ;;
			..) out="${out%/*}" ;;
			*) out="$out/$seg" ;;
		esac
	done
	_NORM="${out:-/}"
}

# silk_marker_dir <session-id> — echo this session's marker directory, under
# the plugin's own data directory (CLAUDE_PLUGIN_DATA on Claude Code,
# COPILOT_PLUGIN_DATA on Copilot, else the pluginfinity state directory
# $XDG_STATE_HOME/pluginfinity/silk), never under ~/.claude/. The id is
# untrusted envelope input that becomes a path segment: one holding anything
# but letters, digits, `-` and `_` is replaced by `_no-session`. Creates
# nothing; the caller makes the directory.
silk_marker_dir() {
	local session="${1:-}" base
	case "$session" in "" | *[!A-Za-z0-9_-]*) session="_no-session" ;; esac
	base="${CLAUDE_PLUGIN_DATA:-${COPILOT_PLUGIN_DATA:-}}"
	[ -n "$base" ] || base="${XDG_STATE_HOME:-${HOME}/.local/state}/pluginfinity/silk"
	printf '%s\n' "${base}/sessions/${session}"
}

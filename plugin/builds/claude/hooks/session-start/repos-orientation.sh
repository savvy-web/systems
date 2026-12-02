#!/usr/bin/env bash
set -euo pipefail

# SessionStart hook (no matcher -- fires on every session start including
# resume/compact): inject vendored-repos orientation context built from
# .repos/config.json (the Task 1 schema: repos, each with url/ref/purpose and
# optional orientation{layout,keyPaths,startHere}/notes[]).
#
# Contract: reads the SessionStart envelope on stdin; resolves PROJECT_DIR via
# hook_project_dir (envelope .cwd first -- worktree-correct, see
# savvy-web/systems#274). No .repos/config.json manifest -> hook_noop.
#
# On a fresh session only (source `startup`; Copilot says `new`), runs
# `savvy repos sync --cwd "$PROJECT_DIR"` first, as a best-effort
# side-effect. A resume or a compact keeps the checkouts the session already
# has, so re-syncing there only costs time; the context still renders on
# every source. The sync runs behind an INTERNAL watchdog (SILK_REPOS_SYNC_TIMEOUT, default
# 6s -- well under this hook's own hooks.json timeout of 10s) so a hung fetch
# can never make the harness kill the whole hook mid-flight. Sync NEVER gates
# the context block: the <vendored_repos> block always renders from the
# manifest, even when sync failed or was killed by the watchdog -- that is
# exactly the offline/degraded case where the agent most needs the warning
# that content may be stale.
#
# The block is budgeted at 2000 chars total. Per-repo blocks accumulate in
# manifest order; once the next block would push the running total over
# budget, that repo and every remaining repo render only the one-line
# overflow form: `- <name> — <purpose> (details: repos_inspect mode:"config")`.

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

hook_require_input

PROJECT_DIR=$(hook_project_dir)

MANIFEST="${PROJECT_DIR}/.repos/config.json"

# Step 1: no manifest -> nothing to orient on. This is the common case (most
# sessions are not in a repo that vendors reference repos), so stay silent.
if [ ! -f "$MANIFEST" ]; then
	hook_noop
	exit 0
fi

# Fail open on a corrupt/unreadable manifest too -- same posture as a missing
# one, since there is nothing valid to render either way.
if ! jq -e '.repos' "$MANIFEST" >/dev/null 2>&1; then
	hook_log "manifest at ${MANIFEST} is invalid or unreadable; skipping"
	hook_noop
	exit 0
fi

# Step 2: on a fresh session, run `savvy repos sync` behind an internal
# watchdog. SYNC_STATE (synced, failed, skipped) feeds the header line below;
# it never blocks context emission.
#
# No process in this subtree may be left as an orphan holding an inherited
# file descriptor: whatever launches this hook (bats `run`, the Claude Code
# harness) may have duplicated its own capture pipe onto a descriptor above
# fd 2 for its own bookkeeping (bats-core does exactly this: `exec 3<&1`).
# Redirecting fd 1/2 on a spawned process does not touch that descriptor, so
# nothing in this subtree may outlive run_sync.
#
# The runner (npx, pnpm exec, bunx) forks the real CLI, which can fork git,
# so killing one PID or its direct children is not enough. `set -m` puts each
# background job in its own process group, and `kill -- -<pgid>` signals the
# whole group, grandchildren included.
kill_group() {
	kill -- "-$1" 2>/dev/null || kill "$1" 2>/dev/null || true
}

# Resolve the runner from the project: Copilot runs hooks from the plugin root.
RUNNER=$(silk_cli_runner)

SYNC_STATE=skipped
run_sync() {
	SYNC_STATE=synced
	set -m
	$RUNNER savvy repos sync --cwd "$PROJECT_DIR" </dev/null >/dev/null 2>&1 &
	local pid=$!
	# The watchdog's own stdio is detached (`</dev/null >/dev/null 2>&1`)
	# BEFORE its `sleep` starts, so a slow-to-reap watchdog can never inherit
	# a live copy of the hook's real stdout in the first place.
	( sleep "${SILK_REPOS_SYNC_TIMEOUT:-6}"; kill_group "$pid" ) </dev/null >/dev/null 2>&1 &
	local watchdog=$!
	set +m
	if ! wait "$pid" 2>/dev/null; then SYNC_STATE=failed; fi
	kill_group "$watchdog"
	wait "$watchdog" 2>/dev/null || true
}
case "$(hook_input source)" in
	startup | new) run_sync ;;
esac

# Step 3: build the context block from the manifest -- unconditionally,
# regardless of SYNC_STATE. One compact JSON record per repo (full + overflow
# renderings); a bash loop below accumulates full blocks in manifest order
# until the 2000-char budget would be exceeded, then switches to the one-line
# overflow form for that repo and everything after it.
RECORDS=$(jq -c '
	(.repos // {}) | to_entries[] |
	{
		full: (
			"- " + .key + " @ " + .value.ref + " — " + .value.purpose
			+ (if ((.value.orientation.layout // "") | length) > 0
				then "\n  layout: " + .value.orientation.layout else "" end)
			+ (if ((.value.orientation.startHere // "") | length) > 0
				then "\n  startHere: " + .value.orientation.startHere else "" end)
			+ ((.value.orientation.keyPaths // {}) | to_entries
				| map("\n  keyPath " + .key + ": " + .value) | join(""))
			+ ((.value.notes // []) | map("\n  note (" + .id + ", " + .ref + "): " + .note) | join(""))
		),
		overflow: ("- " + .key + " — " + .value.purpose + " (details: repos_inspect mode:\"config\")")
	}
' "$MANIFEST")

BUDGET=2000
BODY=""
TOTAL=0
OVERFLOWED=0
while IFS= read -r record; do
	[ -z "$record" ] && continue
	full=$(jq -r '.full' <<< "$record")
	overflow=$(jq -r '.overflow' <<< "$record")
	if [ "$OVERFLOWED" -eq 0 ] && [ $((TOTAL + ${#full} + 1)) -le "$BUDGET" ]; then
		BODY="${BODY}${full}"$'\n'
		TOTAL=$((TOTAL + ${#full} + 1))
	else
		OVERFLOWED=1
		BODY="${BODY}${overflow}"$'\n'
		TOTAL=$((TOTAL + ${#overflow} + 1))
	fi
done <<< "$RECORDS"

# Step 4: header (contract line + sync outcome), then the per-repo body.
CONTRACT_LINE=".repos/** is read-only vendored reference source; repos_inspect to look, repos_manage to act"
case "$SYNC_STATE" in
	synced) SYNC_LINE="synced" ;;
	failed) SYNC_LINE="sync failed or timed out — content may be missing; run: savvy repos sync" ;;
	*) SYNC_LINE="synced at session start; run savvy repos sync to refresh" ;;
esac

CONTEXT=$(cat <<CONTEXT
<vendored_repos>
${CONTRACT_LINE}
judgment layer (when to vendor, sparse-checkout, re-pin rule, notes policy): /silk:repos
${SYNC_LINE}

${BODY}</vendored_repos>
CONTEXT
)

# Step 5.
hook_context "$CONTEXT"

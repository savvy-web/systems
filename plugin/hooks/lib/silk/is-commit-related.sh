#!/usr/bin/env bash
# Cheap heuristic: is this a command the commit hooks should look at?
# Exit 0 if yes, 1 if no.
#
#   is-commit-related.sh <command>            may have created a commit or a PR
#   is-commit-related.sh <command> --message  carries its message on the command line
#   is-commit-related.sh <command> --pr       runs gh pr create|edit; prints that segment
#
# Three commands count, in ANY segment of a compound command (split on
# `;`, `|`, `&`, `(` and newlines, quote-aware), bare or behind `env` and
# `VAR=value` prefixes:
#
#   git commit …
#   gh pr create|edit …
#   bash <path>/commit-create/scripts/commit.sh <file> …
#
# Heredoc bodies are dropped first: a command written into a file is not run.
# So `git add -A && git commit -m …`, `cd x && gh pr create …` and
# `GH_TOKEN=… gh pr create` all count.
#
# The third is the commit path the commit-create skill mandates. It reads its
# message from a file and validates it itself, so `--message` (the PreToolUse
# message check) leaves it out; the PostToolUse check takes all three.
#
# Without a mode flag (the PostToolUse post-commit check), a commit or a
# commit.sh run or gh pr command that follows a `cd`/`pushd` segment is NOT matched: that
# commit lands in another tree, and the hooks resolve the tree from the
# call's own cwd, so they would report on another repository's HEAD. The
# message check (`--message`) and the PR-body check (`--pr`) read only the
# command text, so a `cd` does not matter to them.
#
# The `if` rules on both commit-bash.sh hooks in pluginfinity.config.ts must
# stay a superset of what this accepts.
set -euo pipefail

CMD="${1:-}"
MODE="${2:-}"
[ -z "$CMD" ] && exit 1

# shellcheck source=split-segments.sh
. "${BASH_SOURCE%/*}/split-segments.sh"

# _peel_env <segment> — strip leading blanks, `env` and `VAR=value` prefixes.
_peel_env() {
	local seg="$1" changed=1
	seg="${seg#"${seg%%[![:space:]]*}"}"
	while [ "$changed" -eq 1 ]; do
		changed=0
		if [[ "$seg" =~ ^env[[:space:]]+(.*) ]]; then
			seg="${BASH_REMATCH[1]}"
			changed=1
		elif [[ "$seg" =~ ^[A-Za-z_][A-Za-z0-9_]*=(\"[^\"]*\"|\'[^\']*\'|[^[:space:]]*)[[:space:]]+(.*) ]]; then
			seg="${BASH_REMATCH[2]}"
			changed=1
		fi
	done
	printf '%s' "$seg"
}

# The script path may be bare, double-quoted or single-quoted (a plugin root
# can hold a space), and must end at commit.sh.
SCRIPT='commit-create/scripts/commit\.sh'
SCRIPT_RE="^bash[[:space:]]+(\"[^\"]*${SCRIPT}\"|'[^']*${SCRIPT}'|[^[:space:]\"']*${SCRIPT})([[:space:]]|\$)"
COMMIT_RE='^git[[:space:]]+commit([[:space:]]|$)'
PR_RE='^gh[[:space:]]+pr[[:space:]]+(create|edit)([[:space:]]|$)'

# Heredoc bodies are data (a file being written), not commands.
HOOK_CMD_SEGMENTS=()
hook_split_segments "$(hook_drop_heredoc_bodies "$CMD")"

moved=0
for raw in "${HOOK_CMD_SEGMENTS[@]}"; do
	seg=$(_peel_env "$raw")
	[ -z "$seg" ] && continue
	if [[ "$seg" =~ $PR_RE ]]; then
		if [ "$MODE" = "--pr" ]; then
			printf '%s' "$seg"
			exit 0
		fi
		[ "$MODE" = "--message" ] && exit 0
		[ "$moved" -eq 0 ] && exit 0
		continue
	fi
	[ "$MODE" = "--pr" ] && continue
	if [[ "$seg" =~ $COMMIT_RE ]]; then
		[ "$MODE" = "--message" ] && exit 0
		[ "$moved" -eq 0 ] && exit 0
		continue
	fi
	if [ "$MODE" != "--message" ] && [[ "$seg" =~ $SCRIPT_RE ]]; then
		[ "$moved" -eq 0 ] && exit 0
		continue
	fi
	if [[ "$seg" =~ ^(cd|pushd)([[:space:]]|$) ]]; then
		moved=1
	fi
done
exit 1

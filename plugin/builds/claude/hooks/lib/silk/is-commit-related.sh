#!/usr/bin/env bash
# Cheap heuristic: is this a command the commit hooks should look at?
# Exit 0 if yes, 1 if no.
#
#   is-commit-related.sh <command>            may have created a commit or a PR
#   is-commit-related.sh <command> --message  carries its message on the command line
#
# Three commands count, bare or behind `env VAR=…`, at the START of the
# command only:
#
#   git commit …
#   gh pr create|edit …
#   bash <path>/commit-create/scripts/commit.sh <file> …
#
# The third is the commit path the commit-create skill mandates. It reads its
# message from a file and validates it itself, so `--message` (the PreToolUse
# message check) leaves it out; the PostToolUse check takes all three.
#
# `cd <repo> && bash …/commit.sh <file>` is deliberately NOT matched: that
# commit lands in <repo>, and the hooks resolve the tree from the call's own
# cwd, so they would report on another repository's HEAD.
#
# The `if` rules on post-tool-use/commit-bash.sh in pluginfinity.config.ts
# must stay a superset of what this accepts without `--message`.
set -euo pipefail

CMD="${1:-}"
MODE="${2:-}"
[ -z "$CMD" ] && exit 1

# Match bare and env-prefixed forms (e.g. `env GIT_AUTHOR_DATE=... git commit`).
ENV_PREFIX='(env([[:space:]]+[A-Z_][A-Z0-9_]*=[^[:space:]]+)*[[:space:]]+)?'
if echo "$CMD" | grep -qE "^[[:space:]]*${ENV_PREFIX}git[[:space:]]+commit\\b"; then exit 0; fi
if echo "$CMD" | grep -qE "^[[:space:]]*${ENV_PREFIX}gh[[:space:]]+pr[[:space:]]+(create|edit)\\b"; then exit 0; fi

[ "$MODE" = "--message" ] && exit 1

# The script path may be bare, double-quoted or single-quoted (a plugin root
# can hold a space), and must end at commit.sh.
SCRIPT='commit-create/scripts/commit\.sh'
SCRIPT_PATH="(\"[^\"]*${SCRIPT}\"|'[^']*${SCRIPT}'|[^[:space:]\"']*${SCRIPT})"
if echo "$CMD" | grep -qE "^[[:space:]]*${ENV_PREFIX}bash[[:space:]]+${SCRIPT_PATH}([[:space:]]|\$)"; then exit 0; fi
exit 1

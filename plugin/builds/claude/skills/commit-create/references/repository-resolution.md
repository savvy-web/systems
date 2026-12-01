# Which repository a commit lands in

`commit.sh` and `validate-message.sh` resolve the target repository the same
way, and the current working directory is the primary authority:

1. **Your cwd, if it is inside a git repository, wins.** They run
   `git -C "$PWD" rev-parse --show-toplevel` first. Inside a linked git
   worktree (e.g. `.claude/worktrees/agent-*/`) this correctly resolves to
   the WORKTREE's own root, never the primary checkout — that is where the
   commit belongs.
2. **`CLAUDE_PROJECT_DIR` and `SILK_PROJECT_DIR` are fallbacks, not
   overrides.** Both are routinely inherited: `CLAUDE_PROJECT_DIR` is the
   host's pin to the session's primary checkout, and a coordinating
   session's `SILK_PROJECT_DIR` reaches every subagent it starts in a
   worktree. When either names another worktree of the same repository, cwd
   still wins (a `SILK_PROJECT_DIR` mismatch prints a one-line `NOTICE`). If
   either instead names a genuinely different repository (no shared git
   history with cwd — a cross-repo agent session, or a stale value left over
   from earlier, unrelated work) the scripts refuse rather than guess,
   printing an error that names both paths. Fix this by `cd`-ing to the repo
   you mean to operate on, or by unsetting the variable.
3. Outside any git repository entirely (cwd resolution itself fails), the
   fallback chain is `SILK_PROJECT_DIR` → `CLAUDE_PROJECT_DIR` → the literal
   cwd. To target another repository, `cd` into it, then run the `commit.sh`
   command from `SKILL.md`.

This is the fix for a family of reproduced bugs — savvy-web/systems issues
706, 474, 434 and 418 — where an inherited, stale
`SILK_PROJECT_DIR`/`CLAUDE_PROJECT_DIR` silently outranked the actual working
tree, including a near-miss where one agent's commit almost landed on another
agent's staged tree. If `commit.sh` ever reports the wrong repository, that
is a bug in the resolution above, not something to work around by exporting
an env var and moving on without understanding why it was necessary.

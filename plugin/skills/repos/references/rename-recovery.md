# Recovering a renamed or crashed-rename entry

- **`rename` has no rollback, and a crashed `rename` does not resume by
  re-running it.** `git mv` is not idempotent (a second `git mv <old> <new>`
  after the first succeeded fails with "bad source"), so a hard kill between
  the move and the manifest write leaves a state a blind retry cannot clear —
  the retry dies at the same step. Inspect before retrying, then finish by
  hand in this order:
  1. `git status` and `savvy repos status --drift` — establish which steps
     landed. The worktree at `.repos/<new>` present while the manifest still
     holds `<old>` is the signature of a crash after `git mv`.
  2. If the worktree did **not** move, nothing landed: just re-run
     `savvy repos rename <old> <new>`.
  3. If it did move, complete the remaining steps rather than retrying, and
     **check the `.gitmodules` section name and its `path` field separately** —
     `git mv` rewrites the `path` field but never the section header, so the
     usual post-crash shape is `[submodule ".repos/<old>"]` with
     `path = .repos/<new>` inside it. Registration is keyed on the section
     NAME, so the order matters:
     - Rename the section header to `.repos/<new>` FIRST, if it is still
       `<old>`. Running `sync`/`init` before this registers the old name again
       and you end up undoing it.
     - Edit the manifest key from `<old>` to `<new>` by hand —
       `.repos/config.json` is hand-editable.
     - Then `git submodule sync -- .repos/<new>` and
       `git submodule init -- .repos/<new>` to register the superproject
       config under the canonical name. If you chose to leave the header
       alone, these must name the ACTUAL section instead, or they register
       nothing useful.
     - Finally `savvy repos deregister .repos/<old>` to clear the stale
       registration (or the `repos_manage` `deregister` action; the raw
       `git config --remove-section` route stays sanctioned as a fallback —
       see [the allowances](allowances.md)).
  4. Finish with `savvy repos sync`, which re-asserts the boundary markers
     and re-locks the tree, and `savvy repos status --drift` to confirm
     clean. A crash also skips the relock finalizer, so the tree is left
     writable until that `sync`.
- **An existing checkout whose `.gitmodules` section name was renamed
  out-of-band** (as opposed to via `rename`, which handles this itself) needs
  a one-time local fixup: run `git submodule sync -- <path>` followed by
  `git submodule init -- <path>` to re-register the superproject's own
  `.git/config` under the canonical name — `savvy repos sync`/`repos_manage
  action:"sync"` alone does NOT do this (verified: its "present and
  `.gitmodules` entry already matches" branch only reconciles the remote URL,
  never re-runs `submodule init`). Skipping this leaves `git submodule
  status` reporting a healthy checkout as uninitialized (a leading `-`); the
  module gitdir itself needs no action regardless (it's found by the
  worktree's `.git` pointer, not by name).

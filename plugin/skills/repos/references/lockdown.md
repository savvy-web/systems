# The lockdown, `sync` and `restore`

- **The tools are the sanctioned path for submodule mutations; the manifest
  itself is legitimately hand-editable.** The fs/Bash/MCP guards deny direct
  writes into vendored submodule trees, but `config.json` is deliberately
  exempted — the guards' own deny messages point at it as the way to edit
  notes and orientation by hand, and `repos_manage action:"note"` is simply
  the tool-mediated way to make the same edit. Use `pin`/`add`/`sync` for
  anything that touches a submodule's checkout or gitlink; either the tool or
  a direct edit is fine for notes and orientation.
- **A vendored submodule is not yours to fetch, update, or manage from a git
  client.** State this to yourself before reaching for any git command
  against `.repos/**`, and configure your client accordingly. `sync` declares
  the posture to git itself, in the superproject's **local** config:
  `submodule.<path>.update = none` (so `git submodule update`, `git pull
  --recurse-submodules`, and every GUI client driving them skip these trees)
  and `fetch.recurseSubmodules = false`. Neither is written to `.gitmodules`
  — this is a property of your checkout's workflow, not something published
  to anyone who clones the repo. `submodule.<path>.active` is deliberately
  left `true`: an inactive submodule reads as **uninitialized** in `git
  submodule status` even when fully checked out, which would make every drift
  report claim `missingWorktree`, and `git submodule init` flips it back
  anyway. Do not set it.
- **The real boundary is OS-level, not pattern-matching — and it covers the
  WORKTREE only.** `sync`/`add`/`pin`/`remove`/`rename`/`restore` apply a
  lockdown: after materializing or updating a submodule, every vendored
  working tree — files `444`, directories `555` — goes filesystem-read-only,
  and the tooling re-locks even when the triggering operation itself fails
  partway through. The submodule's **git metadata directory
  (`.git/modules/...`) is deliberately left writable.** Locking it made the
  boundary announce itself only through an `EACCES` naming neither `.repos/`
  nor a reason, and it broke ordinary tooling: a plain `git pull` that moves
  a gitlink recurses by default and dies writing `FETCH_HEAD`, and any client
  keeping per-gitdir state (GitKraken writes a `gk/` directory into every
  gitdir it manages, which no git setting governs) simply cannot work. What
  the worktree lock still buys, verified against git 2.54: editing a vendored
  file fails, and `git reset --hard` fails. What it does **not** stop is `git
  checkout <other>` inside a vendored tree, which moves `HEAD` while leaving
  the worktree stale — so the invariant is not "the pin cannot drift" but
  **"a drifted pin is always detected and one command from repaired"**: git
  reports it as `+<oid>`, drift reports `checkoutDiverged`, and `restore`
  fixes it. Run `savvy repos sync` once per existing checkout to migrate off
  the old metadata lock; unlock still walks the gitdir precisely so that one
  run frees it, and lock never re-locks it.
  `.repos/config.json` is never locked (it's host-repo
  content, not vendored), and `repos_inspect mode:"status"`/`savvy repos
  status` work fine against a locked tree — reads don't need write
  permission. A fresh clone's checkouts stay writable until the first `sync`
  locks them. A `PreToolUse` guard in this plugin denies a Bash write into
  `.repos/**` before the OS does. It is an early warning in front of the
  boundary, not the boundary. If a command shape ever slips past the guard
  anyway, the OS permission still stops the write: an `EACCES` inside
  `.repos/**` means **use the tooling** (`repos_manage`/`savvy repos`), never
  **fix the permissions** — don't `chmod` a vendored tree by hand to work
  around it. That just leaves it writable until the next `sync`/`pin`
  re-locks it out from under you, and it defeats the reason the tree is
  locked in the first place.
- **`sync` re-materializes and re-applies, it does not fix dirtiness.** For
  each manifest entry, `sync` clears stale git locks, re-initializes any
  **absent** submodule checkout, and re-applies each repo's configured sparse
  paths on every run regardless of presence — that's how a manifest sparse
  change propagates to a checkout that already exists. A **present, clean**
  checkout whose gitlink moved (a pulled repin) is checked out onto the
  recorded commit (staged first, then committed) and reported `advanced`, so
  no `restore` is needed after a pull. A submodule that is **present but
  dirty** (stray local edits) has its content left untouched by `sync`: when
  its gitlink moved it is reported `skippedDirty`, otherwise `upToDate` —
  though `sync`'s lockdown pass still chmods the tree read-only regardless,
  so "untouched" covers content only, not permissions. `sync` and `pin` also
  work from a linked git worktree (`git worktree add`), where git keeps
  submodule gitdirs under the worktree's own git dir. Dirtiness is surfaced by `repos_inspect mode:"status"`
  (or `savvy repos status`), not fixed by it. **A dirty vendored tree stays
  locked — don't try to clean it up yourself.** `git reset --hard`,
  deleting-and-re-`sync`ing the working directory, or any other hand-run
  recovery write fails against the OS-level `444`/`555` permissions the same
  way any other write into `.repos/**` does. The sanctioned recovery is
  `repos_manage action:"restore"` (or `savvy repos restore [name...]`) —
  explicit only, never run implicitly by `sync` or anything else: it
  hard-resets the named repos (or, with no names, every dirty one) to their
  staged (falling back to committed) gitlink commit and re-applies sparse
  paths, DISCARDING any uncommitted worktree edits and untracked files in the
  repos it touches. Do **not** `chmod` the tree back to writable by hand to
  work around this — that defeats the lockdown and leaves the tree writable
  until the next `sync`/`pin` re-locks it out from under you regardless.
  Reach for `sync` before hand-running `git submodule` commands against
  `.repos/`, and reach for `restore` before hand-cleaning a dirty checkout.

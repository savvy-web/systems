---
name: repos
description: >-
  Use when working with vendored reference repos under .repos/ or git
  submodules: add, re-pin, rename, remove or restore one, read a drift report,
  or write a note or orientation for the next agent.
---

# Vendored reference repos (`.repos/`)

<!-- pluginfinity:only copilot -->
Pass `cwd`, the absolute path of the project root, to every savvy-mcp tool you call. On this host the server starts in the plugin directory. A call without `cwd` reads the wrong tree.
<!-- /pluginfinity:only -->

`.repos/` holds git submodules vendored purely so an agent has an authoritative
source to read — never a fork to modify. This skill is the judgment layer: it
covers when vendoring is the right move, how narrow to cut the checkout, when a
pin goes stale, and what belongs in the orientation block versus a note. For the
manifest schema and result shapes, read the entry directly with `repos_inspect`
rather than trusting recall — this file states policy, not the wire format.

## When to vendor

Vendor a repo when it serves as a **read-only authority** an agent consults to
answer questions it can't otherwise answer reliably:

- An upstream library this repo depends on, pinned to the **exact version
  actually installed** (via `catalog:`/`workspace:` resolution) — so an agent
  can read the real source instead of guessing from training-data recall of a
  different version.
- A spec or protocol repo (e.g., a schema or RFC source) that this repo
  implements against.

**If the task requires modifying the vendored code, it does not belong in
`.repos/`.** That's a fork: clone it, work in it as its own checkout, and let it
follow its own lifecycle outside this repo's `.repos/` manifest. A `.repos`
entry is committed as read-only-by-convention (guards and file permissions
enforce this; see [the lockdown](references/lockdown.md)); an agent that needs to patch vendored code is fighting the
pattern, not using it.

Don't vendor something the agent can already answer correctly from the
package's own type definitions, README, or a well-known stable public API.
Vendoring has a cost — checkout size, pin maintenance, guard surface — so it
should pay for itself by resolving version-specific or otherwise-unanswerable
questions.

## Sparse discipline

Default to the narrowest tree that answers the questions this vendor exists to
answer. `sparse` in the manifest entry is a `git sparse-checkout` path list —
use it.

- Prefer `src` (or the library's actual source directory) over the repo root.
  Docs-generation config, CI workflows, and test fixtures rarely inform an
  agent's understanding of the library's behavior and just add checkout weight
  and noise an agent has to page past.
- Widen deliberately, not defensively. If orientation notes keep pointing
  outside the sparse set (e.g., an agent needed `docs/` to answer a real
  question), that's a signal to add the path — not a reason to vendor the
  whole tree up front "just in case."
- A spec repo where the spec IS the docs tree is the common exception —
  vendor `docs` (or wherever the spec text lives) narrowly rather than the
  whole repo, but don't sparse a spec repo down to nothing over instinct.

## The re-pin rule

**The pin must track the version actually installed.** When a `catalog:`
dependency bump changes which upstream version this repo is running against,
the `.repos` entry for that library is now stale — its `ref` names a version
this repo no longer uses, and answers the agent reads from it may be wrong for
the current code.

**Bump the dependency and re-pin in the same commit.** This is why
`repos_manage action:"pin"` stages the gitlink and manifest change and returns
a ready-made commit message instead of committing on its own: the caller is
expected to fold that staged change into the same commit as the version bump,
not land it separately. A dependency bump PR that doesn't touch the matching
`.repos` pin is incomplete, not merely stale — treat it the same as a
changeset omission would be treated in a package-version PR.

Pinning also surfaces **stale notes**: any note stamped against a ref other
than the new pin is flagged in the pin result (`staleNoteIds`) and in
`repos status`. Review each one before committing — most survive a small
version bump untouched, but treat the flag as a prompt to check, not to
reflexively delete.

**Verify a pin against the checkout, not against a tag name (#424).** Confirm
what a repo is actually pinned to with `git rev-parse HEAD` run *inside the
vendored checkout* and compare it to the staged gitlink, `git ls-files -s
.repos/<name>` — the two should name the same commit. Don't reach for `git
describe --tags` as the check: in a monorepo upstream (most vendored repos
are), `describe` frequently resolves to the nearest reachable tag, which is
just as often a **sibling package's** release tag as this library's own —
that mismatch is normal monorepo tagging, not drift, and re-pinning against
it would move the pin to the wrong ref.

## Notes editorial policy

A note is the answer to a **vexing question or a commonly-needed path**,
written against the ref the repo is currently pinned to — not a running log
and not a place to restate what's already obvious from the layout. Concretely:

- **Write a note when** an agent burned real time on a wrong assumption, dug
  through several files to find the actual entry point for some behavior, or
  hit a non-obvious gotcha (a rename, a deprecated-but-still-present API, a
  file that looks like the answer but isn't). The note exists so the *next*
  agent doesn't repeat the dig.
- **Don't write a note for** anything that's stable structure — that belongs
  in `orientation` (`layout`, `keyPaths`, `startHere`), not the note list.
  Notes are for the ephemeral and ref-specific; orientation is for the durable
  and version-independent.
- **Promote when a note survives a re-pin.** If a stale-note review after
  `pin` finds the note's content still holds against the new ref, that's the
  signal it was actually durable structure misfiled as a note — promote it
  (`op:"promote"`, `into: "layout"` or `"startHere"`) instead of just
  re-stamping it. A note that keeps surviving pins and never gets promoted is
  a sign the orientation block is under-filled. Promote only targets `layout`
  and `startHere` — `orientation.keyPaths` has no tool write path at all, so a
  discovered key path is added by hand-editing the manifest entry's
  `orientation.keyPaths` map directly, note or no note.
- **Notes are working guidance, not history.** Don't use the note list as a
  per-pin or per-upgrade log (what broke on this advance, which workarounds
  were kept or dropped, which alarms were false). Every pin flags earlier-ref
  notes as stale, so a history note is stale by design, and one per advance
  soon fills the cap, after which every new note needs a consolidation first. Upgrade history
  belongs in a file the repository owns and versions: a changelog-style
  document, its knowledge bundle, or the upgrade's commit and changeset. A
  skill that asks for a record of each advance should write it there, and at
  most leave a note for whatever still steers work against the current ref.
- **The cap is 10 notes per repo, enforced at write time.** Hitting it means
  **consolidate**, not silently fail to add the next one and not delete the
  oldest just to make room. Fold overlapping notes into one, promote whatever
  has proven durable, move anything historical out to a file the repository
  owns, then add the new note.

The standing expectation: an agent who spends real effort resolving a wrong
assumption about a vendored repo leaves a note so the next agent doesn't pay
the same cost.

## The tools

Read exact field names from the tools' schemas, not from recall.

`{{tool mcp__plugin_silk_savvy-mcp__repos_inspect}}` reads and never changes anything:

- `mode:"status"`: for each repo, present, dirty and stale notes.
- `mode:"config"`: the manifest brief with purposes, orientation and notes.
- `mode:"drift"`: the reconciliation in [the drift report](references/drift.md).
- `mode:"gitmodules"`: the parsed `.gitmodules` entries.

`{{tool mcp__plugin_silk_savvy-mcp__repos_manage}}` changes things. One action per call:

- `action:"sync"` re-creates missing checkouts and re-applies sparse paths. It does not clean a dirty tree.
- `action:"pin"` re-pins one repo. It stages the manifest and the gitlink, and returns a commit message and `staleNoteIds`.
- `action:"add"` vendors a new repo (`url`, `ref` and `purpose` are required). It stages the result as `pin` does.
- `action:"note"` with `op:"add"`, `"remove"` or `"promote"` writes the manifest. It does not stage it. You stage and commit it.
- `action:"remove"` unvendors an entry and stages the result. It returns a commit message, the removed notes and `removedEntry`, the whole entry as it stood.
- `action:"rename"` moves an entry to a new name and stages every part. It has no rollback.
- `action:"restore"` hard-resets a dirty repo to its gitlink commit. It discards uncommitted edits and untracked files there. Nothing runs it for you.
- `action:"deregister"` drops a stale local submodule registration.

The CLI is the same: `savvy repos status|sync|pin|add|note|remove|rename|restore|deregister`. `savvy repos status --json` and `savvy repos status --drift [--json]` print structured reports, and `savvy repos add` requires `--purpose`. Run `savvy repos --help` for flags. Do not guess an option name.

## Rules that bite

- **Never write into a vendored tree, and never `chmod` one.** Every vendored worktree is read-only at the OS level, and a `PreToolUse` guard denies the write first. An `EACCES` inside `.repos/**` means use `repos_manage` or `savvy repos`.
- **A vendored submodule is not yours to fetch or update from a git client.** Use `sync` before any hand-run `git submodule` command against `.repos/`.
- **A dirty vendored tree is repaired with `restore`,** never by hand. `git reset --hard` fails against the lock.
- **`.repos/config.json` is hand-editable and never locked.** Notes and orientation may be edited there directly or with `action:"note"`. `orientation.keyPaths` has no tool write path.
- **Carry `orientation` across a re-vendor yourself.** `add` restores nothing. Pass it the `orientation` that `remove` returned in `removedEntry.orientation`. If you skip this, the curated block is gone and `drift` and `status` both report clean. Notes are not meant to survive a re-vendor: promote a durable one first.
- **Do not retry a crashed `rename`.** `git mv` is not idempotent, so the retry fails at the same step. Follow [rename recovery](references/rename-recovery.md).
- **Reading and copying out of `.repos/` is always allowed.** So is `git add .repos/config.json`.

## Which page to read

| When you are | Read |
| --- | --- |
| Reading a drift finding, choosing its remedy, or seeing a vendored repo's own submodule checked out | [The drift report and nested submodules](references/drift.md) |
| Finishing a `rename` that crashed, or fixing a `.gitmodules` section renamed outside the tool | [Rename recovery](references/rename-recovery.md) |
| Hitting `EACCES`, asking what `sync` or `restore` does to a dirty or moved checkout, or what the lock covers | [The lockdown, `sync` and `restore`](references/lockdown.md) |
| Denied by a guard on a command that only reads, stages the manifest or drops a registration | [What the guards allow](references/allowances.md) |

## Known gaps

- **Fresh clones, CI runners, and new worktrees start with empty `.repos/`
  checkouts** — git doesn't populate submodule content on a plain clone.
  Run `savvy repos sync` (or `repos_manage action:"sync"`) once after any of
  these before relying on vendored content being present.
- **GitHub tarball downloads exclude submodule content entirely.** A
  workflow or script that fetches this repo as a tarball (rather than
  `git clone`) will see `.repos/` entries as empty directories with no
  content to sync — vendored content is only ever reachable through an
  actual git checkout with submodules initialized.
- **The shared presets can't reach every place a repo's own config lists
  paths.** Biome, markdownlint, and the shared tsconfig bases exclude
  `.repos/` centrally, but a consuming repo's `pnpm-workspace.yaml` package
  globs, `turbo.json` task `inputs`, and vitest `exclude` lists are
  per-repo config the shared presets don't own — each may need its own
  `.repos` exclusion added by hand in the repo that adopts vendoring.

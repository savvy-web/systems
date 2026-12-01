# Release probes: `--status`, `--watch` and the GitHub release cycle

## `--status`

Render the last journal line per loop: role, phase, whose ball, and any unread inbound mail (files in `.claude/dogfood/<id>/` newer than that journal's `lastMail.in` — the monitor surfaces this passively; `--status` computes it fresh on demand). Report the recommended next action from the phase table in `SKILL.md`.

For a loop in `upstream-pr` or `released`, augment with the action-time GitHub/registry probes (read-only, using the session's existing `gh` auth — never a stored token): `gh pr view` for review state/checks/merged, `gh run list` for silk-release-action progress, and `npm view "<pkg>@<expected-version>" version` ONCE PER PACKAGE (probe with the repo's own package manager — `pnpm view "<pkg>@<expected-version>" version` in a pnpm repo — never a bare `npm view` from the repo root: npm 11 enforces `devEngines.packageManager` and fails there with EBADDEVENGINES; `override-audit.mjs` detects the manager itself) in the cut for whether the release actually landed — the exact expected pair, not a bare `npm view <pkg> version`, which reads whatever the `latest` dist-tag currently points at rather than proving the cut version is published. A multi-package cut publishes staggered (packages have landed minutes apart with every release workflow already green), so "the release landed" means every expected version resolves, and `--watch`'s terminal condition is all of them resolving, not the first. These probes run only when `--status` (or `--watch`/`--exit`) is invoked — never from the background monitor, which stays filesystem-only.

## `--watch`

An explicitly human-requested polling loop (the `/loop` pattern: self-paced interval, e.g. 5–15 minutes) over the same probes as `--status`, for "tell me when the effected release lands." This is the one sanctioned exception to no-polling in this protocol, because a human asked for it and it has a terminal condition: end the loop the moment the probe goal is reached (PR merged / version visible on the registry), and surface the recommended next action (`--adopt` or `--exit`). Do not poll indefinitely or poll without having been asked.

## GitHub release-cycle integration

`upstream-pr` and `released` outlive agent sessions. When the upstream enters `upstream-pr`, it appends a `pr-recorded` journal snapshot carrying `upstream.pr: {repo, number, url}` and sends a `status` mail with the same coordinates; the downstream mirrors those coordinates into its own journal. A `release` mail (or the original request doc) records the expected package set and versions. What GitHub probes do NOT replace: handoff content — pipeline state says *where* upstream is, never *what changed*; API deltas arrive only as `handoff` mail, never inferred from CI state.

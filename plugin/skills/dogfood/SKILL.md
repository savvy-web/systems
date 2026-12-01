---
name: dogfood
description: >-
  Use when two sibling checkouts trade unreleased changes through a file:
  override, or when you read or write mail under .claude/dogfood/: start a
  loop, send or adopt a handoff, check whose turn it is, exit and unlink.
argument-hint: "--init | --send <kind> | --status | --watch | --adopt | --exit"
paths:
  - "**/.claude/dogfood/**"
---

# Dogfood mailbox (`{{skill dogfood}}`)

The user invoked `{{skill dogfood}}` with arguments: `$ARGUMENTS`. A bare invocation, or no recognized flag, means `--status` plus a recommended next action. If you are here because you read or wrote a file under `.claude/dogfood/`, start at [Inbound processing](#inbound-processing).

A **loop** is one collaboration: an (upstream, downstream, linked-package-set) triple between this repo and one sibling checkout. The **downstream** requests changes and consumes artifacts; the **upstream** implements and provides them. Roles are per-loop, not repo-global — a repo can be downstream in one loop and upstream in another simultaneously. The **repo id** is the counterpart's root `package.json` `name`, used as the mailbox directory key; the journal filename is `.claude/dogfood/<counterpart-id>[.<loop-id>].jsonl` where `<loop-id>` defaults to `<counterpart-id>` for the single-loop case. The **ball** says whose move it is; every mail kind deterministically flips or keeps it.

## Which page to read

The body holds what is true for every step. Read the page for the step in front of you before you start it.

| When you are | Read |
| --- | --- |
| Running `--init`: linking packages, deriving the closure, probing the counterpart, opening the journal | [`--init`](references/init.md) |
| Running `--adopt` or `--exit` | [`--adopt` and `--exit`](references/adopt-exit.md) |
| Composing a `--send <kind>` mail, or checking a mail against its contract | [Mail kinds](references/mail-kinds.md) |
| Appending to a journal for the first time in a session, or needing a field or a flag | [The JSONL journal](references/jsonl-journal.md) |
| Running `--status` or `--watch` on a loop in `upstream-pr` or `released`, or recording a PR | [Release probes](references/release-probes.md) |
| About to decide a rule under [Discipline](#discipline) does not apply | [Discipline: each rule with its reason](references/discipline.md) |
| Using `it2` to ring, spawn or watch the counterpart session | [The it2 transport](references/it2-transport.md) |

## Mailbox: location and file format

Mail lands in the RECEIVING repo at `.claude/dogfood/<sender-id>/`. Both repos gitignore `.claude/dogfood` (`--init` adds the entry to both `.gitignore`s if missing). Markdown files, named `YYYY-MM-DD-<kind>[-<slug>].md`, with light YAML frontmatter (`from`, `to`, `kind`, `round`, optional `loop`, optional `in-reply-to`). Templates and content contracts for all six kinds are in [mail kinds](references/mail-kinds.md).

| Kind | Direction | One-line contract |
| --- | --- | --- |
| `briefing` | either, round 0 or a reopened loop's opening round, `--init` only | Generated protocol boot for the counterpart's session. |
| `request` | downstream → upstream | Asks with exact `file:line` cites; long-lived item-status table both sides keep current. |
| `handoff` | upstream → downstream | Exact export signatures/error unions from built `.d.ts`, behavior changes, "intentionally not done" section. |
| `status` | either | Cheap one-liner that only flips ball/phase; also a relay's downstream-notification vehicle (see Discipline). |
| `findings` | downstream → upstream | Adoption results: clean, friction, discrepancies, confirmations. |
| `release` | upstream → downstream | The exit trigger — package names, versions, registry. |

## Inbound processing

Receiving is not a separate mode. When you read a mail file, append the matching journal snapshot first: updated `phase`, `ball` and `lastMail.in`, with `event: "mail-received"`. Do it before you draft a reply and before you start the work the mail asks for. The mail's content will feel more urgent. Append first anyway.

## The two scripts

Run both from here. A reference page names them and does not repeat the path.

```bash
bash "{{skill_dir}}/scripts/journal-append.sh" <journal-path> --event <event> [flags]
bash "{{skill_dir}}/scripts/journal-append.sh" <journal-path> --init --role <downstream|upstream> \
  --counterpart-id <id> --counterpart-path <path> --link-type <pnpm-overrides|file>
node "{{skill_dir}}/scripts/override-audit.mjs" <repo-root>/pnpm-workspace.yaml
```

- **`journal-append.sh`** is the only way to write a journal. Every flag is in [the JSONL journal](references/jsonl-journal.md).
- **`override-audit.mjs`** warns for each override the registry would already satisfy, which is the shape of an over-derived closure. Pass the workspace file explicitly: with no argument it audits `pnpm-workspace.yaml` in the current directory. A warning means re-check the derivation. It is not a failure.

## The state journal

One JSONL file for each loop in each repo: `.claude/dogfood/<counterpart-id>[.<loop-id>].jsonl`, gitignored.

- **Append with `journal-append.sh`. Never edit a journal in place, and never build a line with `jq`.** The script inherits the last valid line, changes only the flags you pass, validates the enums and appends only on success.
- **Each line is a complete snapshot.** The current state is the last valid line. History is the file. A correction is an append with `event: "correction"`. A malformed last line is skipped: readers walk back.
- **`packagesDerived` has three states.** `true`: the closure is derived. `false`: it is not derived yet, and the push guard denies. Absent: this side is the upstream, and the field does not apply. Absent is not `false`.
- **A downstream `--init` writes `packagesDerived: false`**, even when you think you know the closure. Derive it from the built manifest ([`--init`](references/init.md) step 3), then append a `correction` that carries the closure: one `--package '<name>=<override>'` for each entry plus `--packages-derived true`, or `--clear-packages` with `--packages-derived true` when the closure is empty.
- **Never pass `--packages-derived true` alone.** It would mark an empty `packages` array as known-clean.
- **A second loop with the same counterpart** uses a distinct `<loop-id>`. A closed loop reopens with a new `loop-started` line.

## Phase machine

```text
requested → implementing → handoff → adopting → findings ─┐
    ▲                                                     │ (iterate: next round)
    └─────────────────────────────────────────────────────┘
findings (downstream satisfied) → upstream-pr → released → unlinked  (terminal)
```

| Phase | Ball | Meaning |
| --- | --- | --- |
| `requested` | upstream | Request mail sent; upstream to implement. |
| `implementing` | upstream | Upstream working; optional `status` mail on milestones. |
| `handoff` | downstream | Handoff mail landed; downstream to refresh + adopt. |
| `adopting` | downstream | Downstream migrating onto new surfaces and verifying. |
| `findings` | upstream | Findings sent. Iterates (→ `implementing`, `round + 1`) or, when downstream is satisfied, advances. |
| `upstream-pr` | upstream | Upstream's branch is in GitHub review. Review MAY change APIs — if so, upstream sends `status`/`handoff` and phase legally moves BACKWARD to `adopting`. |
| `released` | downstream | Release landed (mail OR probe-verified); downstream runs `--exit`. |
| `unlinked` | — | Terminal. Overrides removed, registry install verified. |

When the counterpart publishes on merge (per the `--init` release-mechanism probe, below), `released` may arrive at any point from `handoff` onward — it is a side effect of the upstream's PR merging, not a step gated on the downstream's `findings`. Do not force the ball backward to `upstream-pr` to accommodate it: the downstream keeps its current phase and records a separate `pr-recorded` or `mail-received` journal event marking what arrived, then continues adopting. This improvisation was already used successfully in a live loop and is sanctioned here rather than ad hoc (savvy-web/systems#368).

## The commands

- **`--init`** starts a loop: gitignore and mailbox directories in both repos, the link closure (downstream only), the counterpart launch and release-mechanism probes, the opening journal line in both repos, and the briefing. Follow [`--init`](references/init.md) step by step. Whose ball opens the loop depends on whether round 1's opening mail has been sent, not on role: step 6 says when to pass `--ball`.
- **`--send <kind>`**:
  1. Compose the mail from its contract in [mail kinds](references/mail-kinds.md). `request` and `findings` append to the loop's existing document. A `handoff` is a new file each round.
  2. Write it to the counterpart's mailbox: `<counterpart-path>/.claude/dogfood/<this-id>/YYYY-MM-DD-<kind>[-slug].md`.
  3. Append this repo's journal snapshot (`round`, `ball`, `phase`, `lastMail.out`, `event: "mail-sent"`). Take the ball from the phase table's row for the phase this mail causes.
  4. Ring the it2 doorbell once when `it2` is available, as [the it2 transport](references/it2-transport.md) says.
- **`--status`** renders the last journal line of each loop: role, phase, whose ball, and unread inbound mail (files in `.claude/dogfood/<id>/` newer than that journal's `lastMail.in`). Then give the next action from the phase table. For a loop in `upstream-pr` or `released`, add the probes in [release probes](references/release-probes.md).
- **`--watch`** polls those probes at a self-paced interval, and only because the user asked. Stop the moment the PR is merged or every expected version is on the registry, and give the next action.
- **`--adopt`** is the downstream's flow after a `handoff`: refresh, check the handoff against the installed `.d.ts`, migrate, bump the declared ranges while still linked, run the gates, draft `findings`. Follow [`--adopt` and `--exit`](references/adopt-exit.md).
- **`--exit`** ends the loop. The upstream verifies the release on the registry and sends `release`. The downstream removes the overrides, runs a clean registry install, re-runs the gates and appends the terminal `unlinked` snapshot. Follow [`--adopt` and `--exit`](references/adopt-exit.md). Only then may the branch push.

Probe a release once for each package: `<pm> view "<pkg>@<version>" version`.

- Use the repository's own package manager. A bare `npm view` from a pnpm repository fails with EBADDEVENGINES.
- Ask for the exact pair. A bare `view <pkg> version` reads the `latest` tag.
- The release has landed only when every package resolves. A multi-package cut publishes minutes apart, with every workflow already green.

## Discipline

Each rule has a reason and an incident in [discipline](references/discipline.md).

- **No push and no PR from a tree that carries a machine-local link.** A `file:` or `link:` override that leaves the repo, in the `overrides:` block of `pnpm-workspace.yaml`, resolves only on this machine. A `PreToolUse` guard denies `git push`, `gh pr create`, `gh pr edit` and their GitKraken and GitHub MCP equivalents on any branch except `dev`. It also denies while a downstream journal says `packagesDerived: false`. It has no bypass. If the guard is wrong, append a `correction` snapshot.
- **Mail is never design documentation.** Promote a learning worth keeping into the repository's design record in a docs pass.
- **Sent mail is immutable.** A correction is a new file plus a `status` mail.
- **`request` and `findings` append.** Keep one item-status table across rounds.
- **A handoff states exports and error unions read from the built `.d.ts`,** never from source or memory. The downstream checks it against the installed types and reports drift as a defect.
- **Before a handoff, the upstream runs one runtime path across each internal peer edge.** Per-package gates cannot see a break between two packages.
- **A probe's fixture must contain the case in dispute.** A caveat in a handoff is a fixture requirement.
- **Reinstall before you verify.** A `file:` override copies. The upstream commit, the upstream `dist/prod` and the downstream `node_modules` can each lag.
- **To show a change is in a build output, search recursively and cite the module path.** Search first for a symbol you know is present, as a control.
- **A downstream clearance does not close the release window. Merge does.** Downstream: state readiness and do not press for merge. Upstream: hold while items are in flight, and say so.
- **Send `status` mail on every milestone.** A repo that is downstream in one loop and upstream in another owes its downstream a `status` when the other loop moves.
- **Derive the link closure from the built manifest,** never from the source manifest or memory. A pnpm override is global: an unneeded one redirects that package for the whole tree.

## Transport and monitoring

The file mailbox and the journal are the source of truth. `it2` is an optional transport when both sessions run in iTerm2: a doorbell on `--send`, a session spawn on `--init`, and a watch on the counterpart session. A doorbell is sent once, never retried, and is only a hint to the receiver. [The it2 transport](references/it2-transport.md) has the commands. Never use it2's auto-approve plugins: approvals stay with the human in each session.

<!-- pluginfinity:only claude -->
A background monitor reports new inbound mail and each journal line that gives this side the ball. It reads the filesystem only and never the network. It does not replace `--status` or `--adopt`. It stays silent for a loop whose last snapshot is `unlinked`.
<!-- /pluginfinity:only -->
<!-- pluginfinity:only copilot -->
Nothing watches the mailbox on this host. Run `--status` to find new mail.
<!-- /pluginfinity:only -->

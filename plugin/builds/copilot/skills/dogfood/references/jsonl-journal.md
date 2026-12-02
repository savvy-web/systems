# The JSONL state journal — full snapshot-line shape

One JSONL file per loop, per repo: `.claude/dogfood/<counterpart-id>[.<loop-id>].jsonl`, gitignored, hand-appended — **never edited in place**. `<loop-id>` defaults to `<counterpart-id>` for the single-loop case, so legacy `.claude/dogfood/<counterpart-id>.jsonl` files remain valid unchanged.

## Why append-only snapshots, not a mutable JSON document

- **Current state = the last valid line.** No fold/reduce logic anywhere — the hook and the monitor both read exactly one line.
- **History = the file.** Every ball-flip, phase change, and mail exchange is a line; the journal reads like a log because it is one.
- **Corrections are appends.** A wrong entry is superseded by appending a corrected snapshot (`event: "correction"`), never by editing in place — safer for hand maintenance than in-place JSON surgery, and the audit trail keeps the mistake visible.
- **Corrupt tails self-heal.** A malformed last line (a session killed mid-write) is skipped; readers walk back to the previous valid line, and the next append supersedes the damage. The enforcement hook, the monitor and `journal-append.sh` all implement this walk-back, with one shared definition of "valid": an **envelope frame**, an object whose `at` and `event` are both strings. Valid JSON that is not a frame (a stray `{"foo":1}`) is walked over like a malformed line. When the journal ends in an unterminated fragment, `journal-append.sh` writes a single newline before the new snapshot. That closes the fragment as a permanent malformed line that every reader skips, and the new snapshot lands on its own line instead of being glued onto the damage. An unterminated tail that is already a complete envelope frame (a hand-appended line saved with no final newline) is the current line for all three readers. The monitor reads it as current but keeps its cursor before it, so the line is re-read, not alerted on again, once its newline lands; a torn fragment that is not yet a frame is held back until it is.
- **A new collaboration can either continue a loop's journal or start another loop journal for the same counterpart.** A fresh `loop-started` line after a terminal `unlinked` line reopens that loop; a simultaneous second loop uses a distinct `<loop-id>` in the filename.

Repeating the static config (`counterpart`, `packages`, `linkType`) on every line costs bytes and buys the no-fold property. The trade is deliberate — don't "optimize" it into a diff-only format.

## Relation to `@effected/jsonl`

The format follows `@effected/jsonl`'s journal model: append-only snapshots, current state as the last valid **envelope** (never merely the last valid JSON), a terminal `unlinked` snapshot, and a cursor that is the byte offset just past the last terminated line (jsonl's `line.end`). The monitor keeps that cursor in-process and reads only the bytes appended since its last poll. A journal that shrinks or is replaced resets the cursor to zero and is re-read in full, which is jsonl's `JournalResync` case. The cursor is not persisted, so turn alerts re-fire in a new session by design.

The lines are flat today. jsonl's envelope nests the payload as `{at, event, scope, data}`, and moving to it is a coordinated migration with every counterpart repo that shares this format, not a local edit.

The plugin does not import `@effected/jsonl`. Its builds ship no `node_modules`, and jsonl needs `effect` as a peer, so the monitor, the hook and the script each apply the same rules with Node built-ins, `jq` and `awk`.

## Snapshot line shape (downstream side)

Shown expanded for readability; each snapshot is ONE line on disk (no pretty-printing when you actually append it — `jq -c` or equivalent).

```jsonc
{
  "at": "2026-07-16T21:40:00Z",
  "event": "mail-received",                     // loop-started | mail-sent | mail-received
                                                //   | phase-change | pr-recorded | correction | unlinked
  "role": "downstream",                          // this repo's role in the loop
  "counterpart": { "id": "effected", "path": "../../spencerbeggs/effected" },
  "packages": [
    { "name": "@effected/npm", "override": "file:../../spencerbeggs/effected/packages/npm/dist/prod/npm/pkg" }
    // … full transitive closure of linked packages
  ],
  "linkType": "pnpm-overrides",                  // "file" also valid; future: "bun"
  "nativeRebuilds": ["esbuild"],                 // `pnpm rebuild` targets after --ignore-scripts installs
  "phase": "adopting",
  "ball": "ours",
  "round": 2,
  "upstream": { "pr": { "repo": "spencerbeggs/effected", "number": 84, "url": "…" } },  // once known
  "lastMail": {
    "in": ".claude/dogfood/effected/2026-07-16-kit-handoff-round-1.md",
    "out": "../../spencerbeggs/effected/.claude/dogfood/savvy-web-systems/systems-dogfood-feedback.md"
  }
}
```

## Field notes

| Field | Notes |
| --- | --- |
| `at` | UTC ISO-8601 timestamp of the append, not of whatever event it describes. |
| `event` | One of `loop-started`, `mail-sent`, `mail-received`, `phase-change`, `pr-recorded`, `correction`, `unlinked`. Pick the one that best names what triggered this append; several fields typically change together (e.g. `mail-received` usually also updates `phase`/`ball`/`lastMail.in`). |
| `role` | `"downstream"` or `"upstream"` for THIS repo, in THIS loop. A repo can be downstream in one loop's journal and upstream in another's — role is per-journal, never global. |
| `counterpart` | Static across the loop's life; repeated on every line by design (see above). `path` is relative to this repo's root. |
| `packages` | Downstream only. The FULL transitive closure of linked `@scope/*` packages, each with the exact `pnpm-workspace.yaml` override string. Re-derive from the lockfile at `--init`/`--adopt` time — never trust a stale in-memory list. |
| `packagesDerived` | Downstream only. `false` means the linked-package closure has NOT been computed yet; `true` means it has, so an empty `packages` array genuinely means nothing is linked. Readers must treat `false` as potentially-linked and fail safe (savvy-web/systems#331). |
| `linkType` | How the closure is linked. `"pnpm-overrides"`: `file:` entries in the `overrides:` block of `pnpm-workspace.yaml`. `"file"`: `file:` specs written straight into a `package.json`, the root's or a workspace package's, in a dependency map, `pnpm.overrides`, npm `overrides` or yarn `resolutions` (sanctioned as of savvy-web/systems#338). The push guard scans both shapes. `"bun"` is a reserved future value, not yet implemented. Do not invent other values. |
| `nativeRebuilds` | Downstream only. Native-module names that need `pnpm rebuild <name>` after an `--ignore-scripts` install. DERIVE this by scanning the resolved tree, never from a remembered example — on the Effect v4 line `@effected/store` uses `node:sqlite` and needs nothing, while the common real answer in a vitest repo is `esbuild`, whose platform binary the skipped postinstall leaves missing. |
| `owner` | An opaque session-scoped token identifying which session wrote this snapshot. Exactly one session may hold a role in a loop; the append helper warns on a mismatch (savvy-web/systems#334). |
| `phase` | See the phase machine in `SKILL.md`. Exactly one of `requested`, `implementing`, `handoff`, `adopting`, `findings`, `upstream-pr`, `released`, `unlinked`. |
| `ball` | `"ours"` or `"theirs"` — whose move it is. Every mail kind deterministically flips or keeps it. |
| `round` | Monotonic, shared by both sides. `briefing` is round 0. |
| `upstream.pr` | Present only once the upstream's branch has gone to review (`pr-recorded` event, `upstream-pr` phase). Mirrored into the downstream's own journal from the upstream's `status` mail. |
| `lastMail.in` / `lastMail.out` | Receiver-repo-relative path to the most recent inbound mail; counterpart-repo-relative (i.e. starting `../../`) path to the most recent outbound mail. The monitor's new-mail detection keys off `lastMail.in`. `journal-append.sh` enforces this at append time (savvy-web/systems#546): `--mail-in` must resolve to an existing file under the repo root, with a bare filename (no `/`) normalized to `.claude/dogfood/<counterpart-id>/<file>` when that path exists, and rejected otherwise; the resolved path must also stay physically under the repo root (`..` traversal and symlinked directories are rejected), and the mail file itself must be a regular file, not a symlink; `--mail-out` is rejected only when it is a bare filename with no `/` at all (existence is never checked, since the counterpart's own layout may differ). A dangling `lastMail.in` — a stat that fails to resolve even after this fix, e.g. on a journal written before it existed — makes the monitor's watermark fall back through a second retry against the journal's counterpart mailbox before giving up to the loop's `loop-started` time. |

## Upstream-side snapshot

The upstream repo's own journal for the same loop mirrors phase/ball but drops what it doesn't own:

- `role: "upstream"`.
- No `packages` / `nativeRebuilds` — the upstream links nothing.
- Otherwise the same shape: `counterpart`, `phase`, `ball`, `round`, `lastMail`, and (once relevant) `upstream.pr`.

## Appending a line

Append with the `journal-append.sh` command in `SKILL.md` (savvy-web/systems#338). The blocks below show only its arguments. It inherits the last valid line, patches only what you pass, validates the event/phase/ball enums, and appends only on success. This replaces hand-rolling the full `jq` object on every append.

Opening a loop:

```text
<journal-path> --init --role <downstream|upstream> \
  --counterpart-id <id> --counterpart-path <path> --link-type <pnpm-overrides|file> \
  [--ball <ours|theirs>] [--note <text>] [--owner <token>]
```

`--init` derives the opening `ball` from `--role` per the phase table (`requested` → upstream's ball): a downstream repo gets `ball: theirs`, an upstream repo gets `ball: ours`. That default assumes round 1's `request` mail has already been sent; a loop opened before it exists (e.g. from a pre-filed issue, so the downstream still owes the opening mail) passes an explicit `--ball` on both sides' `--init` appends instead of correcting immediately afterward (see [`--init`](init.md) step 6). A downstream init writes `packages: []`, `packagesDerived: false`, and `nativeRebuilds: []`; an upstream init omits all three fields entirely, per the upstream-side snapshot shape below.

Every later append:

```text
<journal-path> --event <event> \
  [--phase <p>] [--ball <b>] [--round <n>] \
  [--mail-in <path>] [--mail-out <path>] [--note <text>] [--pr <repo#num>] \
  [--packages-derived true|false] [--owner <token>] \
  [--package '<name>=<override>' ...] [--clear-packages]
```

### Recording a closure derived mid-loop

`--package` (repeatable) and `--clear-packages` write the `packages` array on a later append, so a loop that opens link-lazy — `linkType` decided later, `packages: []`, `packagesDerived: false` — can record its real closure at the moment it installs one, instead of choosing between a false `packagesDerived: true` over an empty array and burying the authoritative list in `note` prose where no reader can consume it (savvy-web/systems#508):

```text
<journal-path> --event phase-change --phase adopting --ball ours \
  --package '@effected/templates=file:../../spencerbeggs/effected/packages/templates/dist/prod/npm/pkg' \
  --package '@effected/github=file:../../spencerbeggs/effected/packages/github/dist/prod/npm/pkg' \
  --packages-derived true
```

Rules, all enforced:

- **A snapshot is a complete state, so the flags REPLACE the array — they never merge.** The `--package` flags on one invocation name the whole closure; `--clear-packages` names an empty one. The two are mutually exclusive.
- **Downstream only**, checked against the prior line's `role` — an upstream journal carries no `packages` field at all.
- **A nonempty closure requires an effective `packagesDerived: true`** — passed on the same append, or already carried forward. Writing the array IS the derivation, so a nonempty `packages` alongside `packagesDerived: false` claims the closure is both known and underived, and the script refuses it rather than recording the contradiction. A link-lazy loop carries `false` forward from `--init`, so this is what you hit by default: pass `--packages-derived true` with the `--package` flags. `--clear-packages` is exempt — an empty closure asserts nothing, which is why `--exit` can clear without claiming a derivation.
- **Not valid with `--init`.** A new loop always opens with `packages: []`; a closure derived at init time is recorded by the follow-up append, same as one derived mid-round.
- `--clear-packages` is what `--exit`'s terminal `unlinked` snapshot uses to state the tree is unlinked explicitly, rather than leaving the last live closure standing in the final line.

Deriving the closure is unchanged and still [`--init`](init.md) step 3's job — from the counterpart's BUILT manifest, never its source manifest. These flags record a derivation; they do not perform one.

Only the flags you pass change; every other field (including `counterpart`, `packages`, `linkType`, `nativeRebuilds`, `role`) carries forward unchanged from the last valid line, walking back past a corrupt tail the same way the guard/monitor readers do. `role` is fixed for a loop — the script refuses `--role` outside `--init`; append a `correction` event instead. An owner-token mismatch against the last writer warns (savvy-web/systems#334) rather than rejecting. Nothing is appended unless the composed line validates — a rejected input leaves the journal file byte-identical.

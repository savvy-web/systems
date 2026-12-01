---
name: it2
description: >-
  Use when asked to split iTerm2 panes for subagents, arrange or badge
  terminal panes and windows, or close idle agent panes, with the it2 CLI.
targets:
  copilot: false
---

# it2 pane orchestration (`{{skill it2}}`)

This skill is gated by the SessionStart `<terminal>` block: it only fires
when the session actually runs in iTerm2 with the `it2` CLI installed. If you
landed here without that block having appeared, verify the gate yourself
first — `TERM_PROGRAM` is `iTerm.app` (or `LC_TERMINAL` is `iTerm2`) and
`command -v it2` succeeds — before running anything below.

Everything here drives the raw `it2` CLI directly. It does not assume the
separate `it2-skills` marketplace plugin is installed, and none of it belongs
in a hook: geometry queries and every `it2` call happen at point of use, when
you are actually about to orchestrate, never in SessionStart.

## Split-direction semantics (pinned — this gets inverted routinely)

- `it2 session split --vertical` (`-v`) → the new pane lands to the RIGHT of
  the session you split: side by side, a vertical divider line.
- `it2 session split --horizontal` → the new pane lands BELOW the session you
  split: stacked, a horizontal divider line.
- No direction flag → auto: it2 picks vertical when the split session is
  wider than it is tall, horizontal otherwise — the same rule the heuristic
  below extends.

Read the flag name as "the divider is vertical" / "the divider is
horizontal," not "the panes stack vertically." Getting this backwards turns a
side-by-side layout you wanted into a stacked one, or the reverse.

## Layout heuristic

| Situation | Layout | it2 call |
| --- | --- | --- |
| Tall / portrait pane (height at or above width) | Stack top/bottom | `split --horizontal` |
| Wide / landscape pane | Side by side | `split --vertical` |
| Many subagents in one wide window | Grid: alternate directions, do not cram one axis | mix of both |
| Multiple windows or monitors available | Spread agents across them before over-splitting one window | new window, or target a session by its window frame |

Default: prefer a bare `it2 session split` (its own auto-direction) for a
single split. Force a direction only to build a grid or to spread
deliberately across windows/monitors.

## Geometry queries (call these when you are about to orchestrate)

- `it2 window list --format json` — one entry per window: `frame` (pixel
  origin and size), `fullscreen`, `tab_count`. The array length is the window
  count. Two windows whose `frame` origins land in different, non-adjacent
  pixel ranges are almost certainly on different monitors.
- `it2 session get-info <session-id> --format json --extract grid_size` (or
  `--format json | jq .grid_size`) — the pane's cell dimensions (columns,
  rows). Compare width against height for the portrait/landscape signal the
  heuristic table keys off.

Both are read-only queries; run them fresh at the moment you need the
answer rather than caching a layout decision from earlier in the session.

## Grid recipes

`it2 session split --help` documents the positioning caveat directly:
splitting the SAME session more than once puts every new pane next to the
ORIGINAL, not next to the pane you just created — the naive "split, then
split the result" mental model produces the wrong grid.

- To chain panes in a row or column, split off the newly created session's
  id each time, not the original one.
- `--before` places the new pane before/above the session being split
  instead of after/below, which is how you control which side of a pair the
  new pane lands on: `it2 session split -v --before` then
  `it2 session split -v` around the same origin session yields
  `[new] [original] [new]`.
- `it2 session move <source-session-id> <destination-session-id>
  [--vertical] [--before]` re-parents an EXISTING session as a split pane of
  another — reach for this to reflow a grid after the fact instead of
  closing and re-splitting from scratch.
- `--badge <text>` on `split` sets the new pane's badge in the same call, so
  a spawn-and-badge step can be one command instead of two.

## Badging

`it2 session badge set [<session-id>] "<text>"` (omit the session id to
target the current session). Badge every pane you spawn for a subagent with
a session-id prefix, so the user can tell which pane belongs to which
dispatch at a glance — for example
`it2 session badge set "$PANE_SID" "${SUBAGENT_ID}: turborepo"`.

## Dismiss-and-close discipline

This is the SessionStart rule in full. Idle subagents and leftover panes make
the session hard for the user to follow, and an idle subagent wastes tokens.
The panes are yours to tidy: never leave the user to close them.

1. **Decide when the subagent reports.** The moment a subagent reports,
   decide whether you will retask it. If you will not, shut it down then,
   not at the end of the session. "Leave it idle just in case" is not a
   reason to keep one.
2. **Close its pane once it has shut down.** Wait for the shutdown first, so
   you do not cut off a subagent that is still writing its report.
3. **Close the pane yourself when nothing will acknowledge.** A subagent
   with no messaging tool cannot acknowledge a shutdown, and a subagent
   whose launch failed never ran. Each still leaves a pane, and you close it.
4. **Check before you end a turn.** No finished subagent is still running
   and no orphaned pane is left. `it2 session list` shows the panes that are
   open.

`it2 session close <session-id>` closes a pane. Add `--force` to skip the
confirmation prompt. It accepts several session ids in one call.

## When NOT to orchestrate

- A single, trivial subagent dispatch — do not split a pane for one quick
  fire-and-forget task.
- The user has not asked for parallelism and the work does not call for
  it — do not manufacture panes to look busy.
- Headless or no real iTerm2 window (plain SSH terminal, CI, tmux without
  iTerm2). The SessionStart gate should have kept this skill from firing in
  that case; if it did anyway, re-check `command -v it2` and
  `TERM_PROGRAM`/`LC_TERMINAL` before calling anything.

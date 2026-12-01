#!/usr/bin/env bats
# __test__/monitor-dogfood-mail.bats
#
# Coverage for monitors/dogfood-mail.mjs: the filesystem-only half of the
# dogfood mailbox protocol (skills/dogfood/SKILL.md). Two things watched:
#   1. inbound mailboxes ".claude/dogfood/<id>/*.md" newer than the loop's
#      journaled lastMail.in, not yet notified;
#   2. journals ".claude/dogfood/*.jsonl" -- a new tail line whose `ball` is
#      "ours".
# No network is ever touched by this script -- these tests assert that by
# construction (fixture trees are local files only).

load common

# Monitors are a Claude Code feature; the Copilot build carries the files inert.
SILK_TARGETS=claude


silk_file_setup() {
	MONITOR="${PLUGIN_ROOT}/monitors/dogfood-mail.mjs"

	common_setup
}

# write_journal_line <project> <loop-id> <json-line> -- append a raw JSONL
# line to .claude/dogfood/<loop-id>.jsonl.
write_journal_line() {
	local project="$1" loop_id="$2" line="$3"
	local dir="${project}/.claude/dogfood"
	mkdir -p "$dir"
	printf '%s\n' "$line" >> "${dir}/${loop_id}.jsonl"
}

# write_mail <project> <loop-id> <filename> <kind> <round> <heading> [loop] --
# write a mail file into the inbound mailbox for <loop-id>.
write_mail() {
	local project="$1" loop_id="$2" filename="$3" kind="$4" round="$5" heading="$6" loop="${7:-}"
	local dir="${project}/.claude/dogfood/${loop_id}"
	mkdir -p "$dir"
	cat > "${dir}/${filename}" <<-EOF
	---
	from: ${loop_id}
	to: savvy-web-systems
	kind: ${kind}
	round: ${round}
	${loop:+loop: ${loop}}
	---

	# ${heading}

	Body text.
	EOF
}

@test "no .claude/dogfood directory: no output, no crash" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "journal present, ball is theirs: no turn alert" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-sent","role":"downstream","phase":"requested","ball":"theirs","round":1}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "terminal unlinked snapshot with ball ours: no turn alert (issue #314)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-sent","role":"downstream","phase":"unlinked","ball":"ours","round":3}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "journal present, ball is ours: turn alert names loop and phase" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood: ball is ours in loop "effected" (phase: adopting). Load the /silk:dogfood skill before you act on it.'* ]]
	done
}

@test "corrupt tail line: walks back to the previous valid snapshot" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected '{"broken":'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood: ball is ours in loop "effected" (phase: adopting)'* ]]
	done
}

@test "journal with no valid line at all: no turn alert, no crash" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected 'not json'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[ -z "$output" ]
	done
}

@test "new mail newer than lastMail.in: surfaced with kind, round, and heading" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-16-handoff-round-2.md" handoff 2 "Round 2 handoff: npm kit changes"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"handoff","ball":"ours","round":2,"lastMail":{"in":".claude/dogfood/effected/2026-07-15-request-round-1.md"}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood mail from effected: handoff (round 2) — Round 2 handoff: npm kit changes'* ]]
	# Nothing loads the dogfood skill because a mail file was read, so the
	# notification itself names it.
	[[ "$output" == *'dogfood mail from effected: handoff (round 2) — Round 2 handoff: npm kit changes. Load the /silk:dogfood skill before you act on it.'* ]]
	done
}

@test "mail file already recorded as lastMail.in: not re-surfaced" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-16-handoff-round-2.md" handoff 2 "Round 2 handoff"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2,"lastMail":{"in":".claude/dogfood/effected/2026-07-16-handoff-round-2.md"}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" != *"dogfood mail from"* ]]
	# still reports the turn alert -- only the mail line is suppressed
	[[ "$output" == *'dogfood: ball is ours in loop "effected"'* ]]
	done
}

# --- issue #339: turn-flips caused by the session's own journal appends ------
# The monitor must not re-announce a turn to the very session that already
# learned about the triggering mail from an earlier mail event. A flip citing
# mail the monitor has not already surfaced (a genuine inbound turn) must
# still fire.

@test "own-append turn-flip citing already-surfaced mail: no turn alert (issue #339)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-20-handoff-round-1.md" handoff 1 "Round 1 handoff"

	local harness="${SILK_TMP}/self-echo.mjs"
	cat > "$harness" <<-EOF
	import { appendFileSync } from "node:fs";
	import { join } from "node:path";
	import { scan, diagnose } from "${MONITOR}";

	const root = process.env.CLAUDE_PROJECT_DIR;
	let prev = { journals: new Map(), mailboxes: new Map() };

	const c1 = await scan();
	const r1 = diagnose(c1, prev);
	prev = r1.next;
	console.log("TICK1:" + r1.lines.length);

	// The session reads the mail and appends its own turn-flip snapshot
	// citing it as lastMail.in -- the self-echo this fix suppresses.
	appendFileSync(
		join(root, ".claude", "dogfood", "effected.jsonl"),
		JSON.stringify({
			at: "2026-07-20T01:00:00Z",
			event: "mail-received",
			role: "downstream",
			phase: "adopting",
			ball: "ours",
			round: 1,
			lastMail: { in: ".claude/dogfood/effected/2026-07-20-handoff-round-1.md" },
		}) + "\n",
	);

	const c2 = await scan();
	const r2 = diagnose(c2, prev);
	console.log("TICK2:" + r2.lines.length);
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *"TICK1:1"* ]]
	[[ "$output" == *"TICK2:0"* ]]
	done
}

@test "inbound flip citing not-yet-surfaced mail: turn alert still emits (issue #339)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-20T00:00:00Z","event":"loop-started","role":"downstream","phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'

	local harness="${SILK_TMP}/genuine-flip.mjs"
	cat > "$harness" <<-EOF
	import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
	import { join } from "node:path";
	import { scan, diagnose } from "${MONITOR}";

	const root = process.env.CLAUDE_PROJECT_DIR;
	let prev = { journals: new Map(), mailboxes: new Map() };

	const c1 = await scan();
	const r1 = diagnose(c1, prev);
	prev = r1.next;
	console.log("TICK1:" + r1.lines.length);

	// A brand new mail file this monitor has never surfaced, and the journal
	// already reflecting it in the same tick -- not a self-echo of anything
	// this monitor already told the session about.
	mkdirSync(join(root, ".claude", "dogfood", "effected"), { recursive: true });
	writeFileSync(
		join(root, ".claude", "dogfood", "effected", "2026-07-21-request-round-2.md"),
		"---\nfrom: effected\nto: savvy-web-systems\nkind: request\nround: 2\n---\n\n# Round 2 request\n\nBody text.\n",
	);
	appendFileSync(
		join(root, ".claude", "dogfood", "effected.jsonl"),
		JSON.stringify({
			at: "2026-07-21T00:00:00Z",
			event: "mail-received",
			role: "downstream",
			phase: "adopting",
			ball: "ours",
			round: 2,
			lastMail: { in: ".claude/dogfood/effected/2026-07-21-request-round-2.md" },
		}) + "\n",
	);

	const c2 = await scan();
	const r2 = diagnose(c2, prev);
	console.log("TICK2:" + r2.lines.length);
	for (const line of r2.lines) console.log(line);
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *"TICK1:0"* ]]
	[[ "$output" == *'dogfood: ball is ours in loop "effected"'* ]]
	done
}

@test "multiple loops: independent turn alerts and mail" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2}'
	write_journal_line "$CLAUDE_PROJECT_DIR" other-repo \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-sent","role":"upstream","phase":"upstream-pr","ball":"theirs","round":1}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'"effected"'* ]]
	[[ "$output" != *'"other-repo"'* ]]
	done
}

@test "same counterpart with two loop journals: turn alert is per loop id" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-a \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-sent","role":"upstream","phase":"upstream-pr","ball":"theirs","round":1}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'"effected.loop-a"'* ]]
	[[ "$output" != *'"effected.loop-b"'* ]]
	done
}

@test "mail loop frontmatter routes same-counterpart mail to the matching loop journal" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-16-findings-loop-b.md" findings 2 "Loop B findings" loop-b
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-a \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"adopting","ball":"ours","round":2,"lastMail":{"in":".claude/dogfood/effected/2026-07-16-findings-loop-b.md"}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"findings","ball":"theirs","round":2,"lastMail":{"in":".claude/dogfood/effected/2026-07-15-handoff-loop-b.md"}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood mail from effected (loop effected.loop-b): findings (round 2) — Loop B findings'* ]]
	done
}

@test "loop attribution handles counterpart ids containing dots" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" savvy.web "2026-07-16-findings-loop-b.md" findings 2 "Loop B findings" loop-b
	write_journal_line "$CLAUDE_PROJECT_DIR" savvy.web.loop-a \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","counterpart":{"id":"savvy.web","path":"../../x"},"phase":"adopting","ball":"ours","round":2,"lastMail":{"in":".claude/dogfood/savvy.web/2026-07-16-findings-loop-b.md"}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" savvy.web.loop-b \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"upstream","counterpart":{"id":"savvy.web","path":"../../x"},"phase":"findings","ball":"theirs","round":2,"lastMail":{"in":".claude/dogfood/savvy.web/2026-07-15-handoff-loop-b.md"}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood mail from savvy.web (loop savvy.web.loop-b): findings (round 2) — Loop B findings'* ]]
	done
}

@test "quiet second tick: no repeated notifications for an unchanged snapshot or already-notified mail" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-16-handoff-round-2.md" handoff 2 "Round 2 handoff"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"handoff","ball":"ours","round":2,"lastMail":{"in":".claude/dogfood/effected/2026-07-15-request-round-1.md"}}'

	local harness="${SILK_TMP}/double-tick.mjs"
	cat > "$harness" <<-EOF
	import { scan, diagnose } from "${MONITOR}";
	let prev = { journals: new Map(), mailboxes: new Map() };
	const c1 = await scan();
	const r1 = diagnose(c1, prev);
	prev = r1.next;
	console.log("TICK1:" + r1.lines.length);
	const c2 = await scan();
	const r2 = diagnose(c2, prev);
	console.log("TICK2:" + r2.lines.length);
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *"TICK1:2"* ]]
	[[ "$output" == *"TICK2:0"* ]]
	done
}

# --- issue #344: an unresolvable lastMail.in must not replay the mailbox ------
# Both cases previously fell back to a watermark of 0, so every file in the
# mailbox counted as newer and a reopened loop replayed the whole archive of the
# preceding collaboration. The fallback is now the current loop's `loop-started`
# time, so mail predating this collaboration is never new to it.

@test "reopened loop with lastMail.in null: prior collaboration's mail is not replayed (issue #344)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-20-handoff-round-4.md" handoff 4 "Old handoff from the closed loop"
	touch -t 202607200000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-07-20-handoff-round-4.md"
	# previous collaboration closed, then a fresh one opened with no mail yet
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-20T12:00:00Z","event":"unlinked","role":"downstream","phase":"unlinked","ball":"ours","round":4,"lastMail":{"in":".claude/dogfood/effected/2026-07-20-handoff-round-4.md"}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-24T23:00:00Z","event":"loop-started","role":"downstream","phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" != *"dogfood mail from"* ]]
	done
}

@test "reopened loop with lastMail.in null: mail arriving after loop-started IS surfaced (issue #344)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-20-handoff-round-4.md" handoff 4 "Old handoff from the closed loop"
	touch -t 202607200000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-07-20-handoff-round-4.md"
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-25-request-round-1.md" request 1 "Fresh request in the new loop"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-24T23:00:00Z","event":"loop-started","role":"downstream","phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood mail from effected: request (round 1) — Fresh request in the new loop'* ]]
	[[ "$output" != *"Old handoff from the closed loop"* ]]
	done
}

@test "lastMail.in naming a nonexistent file: falls back to loop-started, not to everything (issue #344)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-20-handoff-round-4.md" handoff 4 "Old handoff from the closed loop"
	touch -t 202607200000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-07-20-handoff-round-4.md"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-24T23:00:00Z","event":"loop-started","role":"downstream","phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	# a hand-authored append citing a filename that does not exist
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-25T01:00:00Z","event":"mail-received","role":"downstream","phase":"handoff","ball":"ours","round":1,"lastMail":{"in":".claude/dogfood/effected/typo-does-not-exist.md"}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" != *"Old handoff from the closed loop"* ]]
	done
}

@test "journal with no loop-started line: unresolvable pointer still degrades to surfacing mail" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-25-request-round-1.md" request 1 "Request with no loop-started anywhere"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-25T01:00:00Z","event":"mail-received","role":"downstream","phase":"handoff","ball":"ours","round":1,"lastMail":{"in":null}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood mail from effected: request (round 1) — Request with no loop-started anywhere'* ]]
	done
}

# --- multi-loop mailboxes: unattributed mail still gets a watermark ----------
# A counterpart hosting two loops has no journal named for the counterpart
# itself, so mail without `loop:` frontmatter pins to no single journal. That
# path must not fall back to a watermark of 0 -- doing so replays the whole
# archive of the earlier collaboration the first tick after the second loop
# opens, which is #344 reopened through a new door. Every mail file written
# before loop-scoped journals existed lacks `loop:`, so this is the common case,
# not a corner one.

@test "multi-loop mailbox: unattributed archived mail is not replayed" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-01-01-handoff-round-9.md" handoff 9 "Archived mail from a closed loop"
	touch -t 202601010000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-01-01-handoff-round-9.md"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-a \
		'{"at":"2026-07-16T00:00:00Z","event":"loop-started","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-07-17T00:00:00Z","event":"loop-started","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" != *"dogfood mail from"* ]]
	done
}

@test "multi-loop mailbox: unattributed mail newer than the earliest loop IS surfaced" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-01-01-handoff-round-9.md" handoff 9 "Archived mail from a closed loop"
	touch -t 202601010000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-01-01-handoff-round-9.md"
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-18-request-round-1.md" request 1 "Unrouted but genuinely new"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-a \
		'{"at":"2026-07-16T00:00:00Z","event":"loop-started","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-07-17T00:00:00Z","event":"loop-started","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood mail from effected: request (round 1) — Unrouted but genuinely new'* ]]
	[[ "$output" != *"Archived mail from a closed loop"* ]]
	done
}

@test "multi-loop mailbox: unattributed mail suppresses a later self-echoing turn flip (issue #339)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-18-request-round-1.md" request 1 "Unrouted but genuinely new"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-a \
		'{"at":"2026-07-16T00:00:00Z","event":"loop-started","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-07-17T00:00:00Z","event":"loop-started","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'

	local harness="${SILK_TMP}/multi-loop-echo.mjs"
	cat > "$harness" <<-EOF
	import { appendFileSync } from "node:fs";
	import { join } from "node:path";
	import { scan, diagnose } from "${MONITOR}";
	const root = process.env.CLAUDE_PROJECT_DIR;
	let prev = { journals: new Map(), mailboxes: new Map() };
	const r1 = diagnose(await scan(), prev);
	prev = r1.next;
	for (const line of r1.lines) console.log("TICK1:" + line);

	// loop-a's session records the mail the monitor just surfaced. The flip to
	// "ours" cites a file already announced, so it carries nothing new.
	appendFileSync(
		join(root, ".claude", "dogfood", "effected.loop-a.jsonl"),
		JSON.stringify({
			at: "2026-07-18T01:00:00Z",
			event: "mail-received",
			role: "downstream",
			counterpart: { id: "effected", path: "../../x" },
			phase: "adopting",
			ball: "ours",
			round: 1,
			lastMail: { in: ".claude/dogfood/effected/2026-07-18-request-round-1.md" },
		}) + "\n",
	);

	const r2 = diagnose(await scan(), prev);
	console.log("TICK2:" + r2.lines.length);
	for (const line of r2.lines) console.log("TICK2LINE:" + line);
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *"TICK1:dogfood mail from effected: request (round 1) — Unrouted but genuinely new"* ]]
	[[ "$output" == *"TICK2:0"* ]]
	done
}

# --- mixed bare + loop-scoped journals: the migration shape -------------------
# A counterpart that keeps its bare `<id>.jsonl` and opens `<id>.<loop>.jsonl`
# beside it has a non-null defaultJournal, so an earlier fix that fanned out only
# when NO default existed still narrowed unpinned mail to the bare journal. Every
# existing loop migrates through exactly this shape, so it is the common path.

@test "bare journal beside a loop-scoped one: unpinned mail suppresses loop-b's self-echo (issue #339)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-09-01-request-round-1.md" request 1 "Genuinely new inbound"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-08-01T00:00:00Z","event":"loop-started","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-08-02T00:00:00Z","event":"loop-started","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'

	local harness="${SILK_TMP}/mixed-echo.mjs"
	cat > "$harness" <<-EOF
	import { appendFileSync } from "node:fs";
	import { join } from "node:path";
	import { scan, diagnose } from "${MONITOR}";
	const root = process.env.CLAUDE_PROJECT_DIR;
	let prev = { journals: new Map(), mailboxes: new Map() };
	const r1 = diagnose(await scan(), prev);
	prev = r1.next;
	for (const line of r1.lines) console.log("TICK1:" + line);
	console.log("KEYS:" + [...prev.mailboxes.keys()].sort().join(","));

	// loop-b's session records the mail the monitor just surfaced.
	appendFileSync(
		join(root, ".claude", "dogfood", "effected.loop-b.jsonl"),
		JSON.stringify({
			at: "2026-09-02T00:00:00Z",
			event: "mail-received",
			role: "upstream",
			counterpart: { id: "effected", path: "../../x" },
			phase: "adopting",
			ball: "ours",
			round: 1,
			lastMail: { in: ".claude/dogfood/effected/2026-09-01-request-round-1.md" },
		}) + "\n",
	);

	const r2 = diagnose(await scan(), prev);
	console.log("TICK2:" + r2.lines.length);
	for (const line of r2.lines) console.log("TICK2LINE:" + line);
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *"TICK1:dogfood mail from effected: request (round 1) — Genuinely new inbound"* ]]
	[[ "$output" == *"KEYS:effected,effected.loop-b"* ]]
	[[ "$output" == *"TICK2:0"* ]]
	done
}

@test "bare journal beside a loop-scoped one: watermark is the earliest loop, not the default journal's" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	# The bare journal opened LAST, so judging unpinned mail by it alone would
	# silence a file that is genuinely new to the older loop-b.
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-07-15-request-round-1.md" request 1 "New to loop-b, older than the bare loop"
	touch -t 202607150000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-07-15-request-round-1.md"
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-01-01-handoff-round-9.md" handoff 9 "Archived mail predating every loop"
	touch -t 202601010000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-01-01-handoff-round-9.md"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-08-01T00:00:00Z","event":"loop-started","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-07-01T00:00:00Z","event":"loop-started","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood mail from effected: request (round 1) — New to loop-b, older than the bare loop'* ]]
	[[ "$output" != *"Archived mail predating every loop"* ]]
	done
}

@test "loop: naming a journal that does not exist is not pinned to the default journal" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-09-01-findings-typo.md" findings 2 "Names a loop that is not there" loop-zzz
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-08-01T00:00:00Z","event":"loop-started","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-08-02T00:00:00Z","event":"loop-started","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'

	local harness="${SILK_TMP}/unmatched-loop.mjs"
	cat > "$harness" <<-EOF
	import { scan, diagnose } from "${MONITOR}";
	const r = diagnose(await scan(), { journals: new Map(), mailboxes: new Map() });
	for (const line of r.lines) console.log("LINE:" + line);
	console.log("KEYS:" + [...r.next.mailboxes.keys()].sort().join(","));
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *"LINE:dogfood mail from effected: findings (round 2) — Names a loop that is not there"* ]]
	# unmatched loop: pins nothing, so it is recorded against every candidate
	[[ "$output" == *"KEYS:effected,effected.loop-b"* ]]
	done
}

# --- closed loops must not lower the counterpart's watermark ------------------
# `--exit` keeps the journal deliberately (no delete, no archive step), so a
# terminated loop-scoped journal outlives its collaboration and sits beside the
# live one. Nothing can be new to a loop that is over, so it must not contribute
# a watermark -- fanning out over it drags the bar back to its `loop-started`
# and replays both loops' archives (#344).

@test "closed loop beside a live one: its watermark does not replay the archive (issue #344)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-03-01-handoff-round-9.md" handoff 9 "Archived mail from the closed loop"
	touch -t 202603010000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-03-01-handoff-round-9.md"
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-08-20-status-round-4.md" status 4 "Last mail the live loop processed"
	touch -t 202608200000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-08-20-status-round-4.md"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-08-20T00:00:00Z","event":"mail-received","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"adopting","ball":"theirs","round":4,"lastMail":{"in":".claude/dogfood/effected/2026-08-20-status-round-4.md"}}'
	# a loop that opened earlier and has since been --exit'd
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-01-01T00:00:00Z","event":"loop-started","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-02-01T00:00:00Z","event":"unlinked","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"unlinked","ball":"ours","round":3,"lastMail":{"in":null,"out":null}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" != *"dogfood mail from"* ]]
	done
}

@test "every loop closed: mail they already processed stays silent" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-03-01-handoff-round-9.md" handoff 9 "Archived mail from a closed loop"
	touch -t 202603010000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-03-01-handoff-round-9.md"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-08-01T00:00:00Z","event":"loop-started","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-08-25T00:00:00Z","event":"unlinked","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"unlinked","ball":"ours","round":4,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-01-01T00:00:00Z","event":"loop-started","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-02-01T00:00:00Z","event":"unlinked","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"unlinked","ball":"ours","round":3,"lastMail":{"in":null,"out":null}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" != *"dogfood mail from"* ]]
	done
}

# --- notified state back-fills onto a journal that appears later --------------
# `--init` opening a second loop for mail the monitor just announced is the
# sequence this feature exists to enable. The new journal's notified set starts
# empty, and the re-announce is correctly suppressed, so without a back-fill the
# new loop's first `ball: ours` append fires a spurious turn alert (#339).

@test "journal created after mail was surfaced: back-filled, so its first flip is silent (issue #339)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-09-01-request-round-1.md" request 1 "New inbound"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-08-01T00:00:00Z","event":"loop-started","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'

	local harness="${SILK_TMP}/backfill.mjs"
	cat > "$harness" <<-EOF
	import { writeFileSync, appendFileSync } from "node:fs";
	import { join } from "node:path";
	import { scan, diagnose } from "${MONITOR}";
	const root = process.env.CLAUDE_PROJECT_DIR;
	const loopB = join(root, ".claude", "dogfood", "effected.loop-b.jsonl");
	const counterpart = { id: "effected", path: "../../x" };
	let prev = { journals: new Map(), mailboxes: new Map() };

	const r1 = diagnose(await scan(), prev);
	prev = r1.next;
	for (const line of r1.lines) console.log("TICK1:" + line);

	// --init opens a second loop AFTER the mail was already surfaced
	writeFileSync(
		loopB,
		JSON.stringify({
			at: "2026-08-02T00:00:00Z",
			event: "loop-started",
			role: "upstream",
			counterpart,
			phase: "requested",
			ball: "theirs",
			round: 1,
			lastMail: { in: null, out: null },
		}) + "\n",
	);
	const r2 = diagnose(await scan(), prev);
	prev = r2.next;
	console.log("TICK2:" + r2.lines.length);
	console.log("LOOPB:" + [...(prev.mailboxes.get("effected.loop-b")?.notified ?? [])].join(","));

	appendFileSync(
		loopB,
		JSON.stringify({
			at: "2026-09-02T00:00:00Z",
			event: "mail-received",
			role: "upstream",
			counterpart,
			phase: "adopting",
			ball: "ours",
			round: 1,
			lastMail: { in: ".claude/dogfood/effected/2026-09-01-request-round-1.md" },
		}) + "\n",
	);
	const r3 = diagnose(await scan(), prev);
	console.log("TICK3:" + r3.lines.length);
	for (const line of r3.lines) console.log("TICK3LINE:" + line);
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *"TICK1:dogfood mail from effected: request (round 1) — New inbound"* ]]
	[[ "$output" == *"TICK2:0"* ]]
	[[ "$output" == *"LOOPB:2026-09-01-request-round-1.md"* ]]
	[[ "$output" == *"TICK3:0"* ]]
	done
}

@test "every loop closed: mail past what they processed IS announced, so the loop can be reopened" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-03-01-status-round-3.md" status 3 "Already processed before the exit"
	touch -t 202603010000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-03-01-status-round-3.md"
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-09-04-request-round-1.md" request 1 "Fresh request to reopen"
	touch -t 202609040000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-09-04-request-round-1.md"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-01-01T00:00:00Z","event":"loop-started","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"requested","ball":"theirs","round":1,"lastMail":{"in":null,"out":null}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-03-01T00:00:00Z","event":"mail-received","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"adopting","ball":"ours","round":3,"lastMail":{"in":".claude/dogfood/effected/2026-03-01-status-round-3.md"}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-04-01T00:00:00Z","event":"unlinked","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"unlinked","ball":"ours","round":3,"lastMail":{"in":".claude/dogfood/effected/2026-03-01-status-round-3.md"}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood mail from effected: request (round 1) — Fresh request to reopen'* ]]
	[[ "$output" != *"Already processed before the exit"* ]]
	# quiescence is scoped to the turn alert, which must stay silent
	[[ "$output" != *"ball is ours"* ]]
	done
}

# --- issue #546: a dangling bare-filename lastMail.in must not replay mail ---
# journal-append.sh now normalizes --mail-in at append time, but a journal
# written before that fix (or hand-authored) can still carry a bare filename
# with no ".claude/dogfood/<counterpart-id>/" prefix. join(ROOT, lastMailIn)
# then fails to stat, and without the retry the watermark silently falls back
# to loop-started (or 0), replaying already-processed mail every session.

@test "lastMail.in as a bare filename: retried against the counterpart mailbox, not re-announced (issue #546)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-08-22-release-catalog-0.6.0.md" release 3 "Release: catalog 0.6.0"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-08-22T00:00:00Z","event":"mail-received","role":"downstream","phase":"released","ball":"theirs","round":3,"lastMail":{"in":"2026-08-22-release-catalog-0.6.0.md"}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" != *"dogfood mail from"* ]]
	done
}

@test "lastMail.in as a bare filename: mail genuinely newer than it is still surfaced (issue #546)" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-08-22-release-catalog-0.6.0.md" release 3 "Release: catalog 0.6.0"
	touch -t 202608220000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-08-22-release-catalog-0.6.0.md"
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-08-25-status-round-4.md" status 4 "Fresher status after the release"
	touch -t 202608250000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-08-25-status-round-4.md"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-08-22T00:00:00Z","event":"mail-received","role":"downstream","phase":"released","ball":"theirs","round":3,"lastMail":{"in":"2026-08-22-release-catalog-0.6.0.md"}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood mail from effected: status (round 4) — Fresher status after the release'* ]]
	[[ "$output" != *"Release: catalog 0.6.0"* ]]
	done
}

@test "every loop closed with two journals: the highest watermark wins, not the earliest" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	# loop-b processed further than the bare loop; mail between the two marks is
	# not new to loop-b, so taking the lowest mark would re-announce it.
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-05-01-status-round-2.md" status 2 "Between the two closed marks"
	touch -t 202605010000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-05-01-status-round-2.md"
	write_mail "$CLAUDE_PROJECT_DIR" effected "2026-09-04-request-round-1.md" request 1 "Past both closed marks"
	touch -t 202609040000 "${CLAUDE_PROJECT_DIR}/.claude/dogfood/effected/2026-09-04-request-round-1.md"
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-04-01T00:00:00Z","event":"unlinked","role":"downstream","counterpart":{"id":"effected","path":"../../x"},"phase":"unlinked","ball":"ours","round":2,"lastMail":{"in":".claude/dogfood/effected/2026-05-01-status-round-2.md"}}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected.loop-b \
		'{"at":"2026-06-01T00:00:00Z","event":"unlinked","role":"upstream","counterpart":{"id":"effected","path":"../../x"},"phase":"unlinked","ball":"ours","round":5,"lastMail":{"in":".claude/dogfood/effected/2026-09-04-request-round-1.md"}}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" != *"dogfood mail from"* ]]
	done
}

# The REGISTERED command: monitors/monitors.json in the Claude build, run by
# pluginfinity's run_monitor (one tick via PLUGINFINITY_MONITOR_MAX_TICKS=1).
# Claude Code starts a monitor in the session's project with no
# CLAUDE_PROJECT_DIR, so the monitor reads its project from its cwd: --cwd.
@test "registered dogfood-mail command runs from monitors.json" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2}'
	run_monitor claude dogfood-mail --cwd "$CLAUDE_PROJECT_DIR"
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood: ball is ours in loop "effected" (phase: adopting)'* ]]
	done
}

# PLUGINFINITY_MONITOR_MAX_TICKS=<n> means "stop after n polls", not only 1:
# two ticks poll twice (one POLL_MS apart) and exit, and the second poll sees
# nothing new, so the turn-flip is announced once.
@test "registered dogfood-mail command stops after --ticks 2" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2}'
	run_monitor claude dogfood-mail --ticks 2 --cwd "$CLAUDE_PROJECT_DIR"
	[ "$status" -eq 0 ]
	[ "$(grep -c 'dogfood: ball is ours in loop "effected"' <<<"$output")" -eq 1 ]
	done
}

# --- @effected/jsonl alignment: envelope frames and cursor-incremental reads --

@test "trailing valid-JSON non-envelope line: walks back to the previous snapshot" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected '{"foo":1}'
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood: ball is ours in loop "effected" (phase: adopting)'* ]]
	done
}

# Two real polls, one POLL_MS apart; the journal gains a ball-ours line between
# them. The second poll reads only the appended bytes and fires once.
@test "journal growing by one line between ticks fires one turn alert" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-sent","role":"downstream","phase":"requested","ball":"theirs","round":1}'
	local out="${SILK_TMP}/monitor.out"
	env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" PLUGINFINITY_MONITOR_MAX_TICKS=2 node "$MONITOR" > "$out" 2>&1 &
	local pid=$!
	sleep 1
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T01:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2}'
	wait "$pid"
	[ "$(grep -c 'dogfood: ball is ours in loop "effected" (phase: adopting)' "$out")" -eq 1 ]
	done
}

@test "torn ball-ours fragment does not fire until the line is completed" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-sent","role":"downstream","phase":"requested","ball":"theirs","round":1}'

	local harness="${SILK_TMP}/torn-tail.mjs"
	cat > "$harness" <<-EOF
	import { appendFileSync } from "node:fs";
	import { join } from "node:path";
	import { scan, diagnose } from "${MONITOR}";

	const journal = join(process.env.CLAUDE_PROJECT_DIR, ".claude", "dogfood", "effected.jsonl");
	const full = JSON.stringify({ at: "2026-07-16T01:00:00Z", event: "mail-received", role: "downstream", phase: "adopting", ball: "ours", round: 2 });
	const cut = full.length - 10;
	let prev = { journals: new Map(), mailboxes: new Map() };
	const tick = async (label) => {
		const r = diagnose(await scan(), prev);
		prev = r.next;
		console.log(label + ":" + r.lines.length);
	};
	await tick("TICK1");
	// A writer mid-append: the bytes so far are no valid JSON, so no frame.
	appendFileSync(journal, full.slice(0, cut));
	await tick("TICK2");
	appendFileSync(journal, full.slice(cut) + "\n");
	await tick("TICK3");
	await tick("TICK4");
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *"TICK1:0"* ]]
	[[ "$output" == *"TICK2:0"* ]]
	[[ "$output" == *"TICK3:1"* ]]
	[[ "$output" == *"TICK4:0"* ]]
	done
}

# Reviewer repro (PR #911): a hand-appended correction saved by an editor that
# writes no final newline. The guard and journal-append.sh treat it as the
# current line, so the monitor must too.
@test "complete ball-ours envelope with no trailing newline fires" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-sent","role":"downstream","phase":"requested","ball":"theirs","round":1}'
	printf '%s' '{"at":"2026-07-16T01:00:00Z","event":"correction","role":"downstream","phase":"adopting","ball":"ours","round":2}' \
		>> "$CLAUDE_PROJECT_DIR/.claude/dogfood/effected.jsonl"
	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$MONITOR" --once
	[ "$status" -eq 0 ]
	[[ "$output" == *'dogfood: ball is ours in loop "effected" (phase: adopting)'* ]]
	done
}

@test "unterminated ball-ours envelope fires once, not again when its newline lands" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-sent","role":"downstream","phase":"requested","ball":"theirs","round":1}'

	local harness="${SILK_TMP}/unterminated-frame.mjs"
	cat > "$harness" <<-EOF
	import { appendFileSync } from "node:fs";
	import { join } from "node:path";
	import { scan, diagnose } from "${MONITOR}";

	const journal = join(process.env.CLAUDE_PROJECT_DIR, ".claude", "dogfood", "effected.jsonl");
	const full = JSON.stringify({ at: "2026-07-16T01:00:00Z", event: "correction", role: "downstream", phase: "adopting", ball: "ours", round: 2 });
	let prev = { journals: new Map(), mailboxes: new Map() };
	const tick = async (label) => {
		const r = diagnose(await scan(), prev);
		prev = r.next;
		console.log(label + ":" + r.lines.length);
	};
	await tick("TICK1");
	appendFileSync(journal, full);
	await tick("TICK2");
	// Same size: the cached view still holds the unterminated frame.
	await tick("TICK3");
	appendFileSync(journal, "\n");
	await tick("TICK4");
	await tick("TICK5");
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *"TICK1:0"* ]]
	[[ "$output" == *"TICK2:1"* ]]
	[[ "$output" == *"TICK3:0"* ]]
	[[ "$output" == *"TICK4:0"* ]]
	[[ "$output" == *"TICK5:0"* ]]
	done
}

@test "truncated or replaced journal: re-read from zero, not resumed from a stale cursor" {
	for SILK_TARGET in $SILK_TARGETS; do
	silk_setup "$SILK_TARGET"
	make_project >/dev/null
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T00:00:00Z","event":"mail-sent","role":"downstream","phase":"requested","ball":"theirs","round":1,"note":"a long note that pads this first line out well past the replacement"}'
	write_journal_line "$CLAUDE_PROJECT_DIR" effected \
		'{"at":"2026-07-16T01:00:00Z","event":"mail-received","role":"downstream","phase":"adopting","ball":"ours","round":2}'

	local harness="${SILK_TMP}/resync.mjs"
	cat > "$harness" <<-EOF
	import { renameSync, writeFileSync } from "node:fs";
	import { join } from "node:path";
	import { scan, diagnose } from "${MONITOR}";

	const dir = join(process.env.CLAUDE_PROJECT_DIR, ".claude", "dogfood");
	const journal = join(dir, "effected.jsonl");
	const line = (phase, round) =>
		JSON.stringify({ at: "2026-07-16T02:00:00Z", event: "phase-change", role: "downstream", phase, ball: "ours", round }) + "\n";
	let prev = { journals: new Map(), mailboxes: new Map() };
	const tick = async (label) => {
		const r = diagnose(await scan(), prev);
		prev = r.next;
		console.log(label + ":" + r.lines.join("|"));
	};
	await tick("TICK1");
	// Truncated in place: the file shrinks below the cursor.
	writeFileSync(journal, line("findings", 3));
	await tick("TICK2");
	// Replaced by rename with a LONGER file: same path, new inode, size grew --
	// resuming at the old offset would land mid-line in unrelated bytes.
	writeFileSync(join(dir, "tmp.next"), line("handoff", 4) +line("upstream-pr", 5) + line("released", 6));
	renameSync(join(dir, "tmp.next"), journal);
	await tick("TICK3");
	EOF

	run env CLAUDE_PROJECT_DIR="$CLAUDE_PROJECT_DIR" node "$harness"
	[ "$status" -eq 0 ]
	[[ "$output" == *'TICK1:dogfood: ball is ours in loop "effected" (phase: adopting)'* ]]
	[[ "$output" == *'TICK2:dogfood: ball is ours in loop "effected" (phase: findings)'* ]]
	[[ "$output" == *'TICK3:dogfood: ball is ours in loop "effected" (phase: released)'* ]]
	done
}

@test "no monitors on Copilot: run_monitor refuses the target" {
	# run_monitor refuses a target without monitors through bats' run.
	run_monitor copilot dogfood-mail
	[ "$status" -eq 1 ]
	[[ "$stderr" == *"copilot has no monitors"* ]]
	[ ! -e "$PLUGIN_DIR/builds/copilot/monitors" ]
}

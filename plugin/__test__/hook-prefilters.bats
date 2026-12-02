#!/usr/bin/env bats
# __test__/hook-prefilters.bats
#
# The `if` prefilters in pluginfinity.config.ts, read from the BUILT hooks
# files. `if` is Claude Code's: no hook process starts for a tool call the
# rule does not match. Copilot has no such field.
#
# What is pinned:
#   - which entries carry which rule, and that no fail-closed guard carries one
#   - that each rule set is a superset of its script's own filter, by running
#     the script's filter over a list of commands and paths
#   - that Copilot gets every hook exactly once, with no `if`
#   - how many hook processes one tool call starts on each host
#
# The rule matching below copies what Claude Code 2.1.333 does, as read from
# its source: a Bash rule is tested against each command's words with `*`
# crossing anything and runs of blanks compared as one space; a path rule
# rooted with `//` is a gitignore pattern read from the filesystem root.
# bats cannot run Claude Code, so a live host is still the only proof that it
# applies a rule this way.

load common

CLAUDE_HOOKS="$PLUGIN_DIR/builds/claude/hooks/hooks.json"
COPILOT_HOOKS="$PLUGIN_DIR/builds/copilot/com.github.copilot/hooks/hooks.json"

# claude_entries — one line per built Claude Code tool-event entry:
# <event> TAB <matcher> TAB <script> TAB <if or -> TAB <closed or open>
claude_entries() {
	jq -r '.hooks | to_entries[] | select(.key | test("ToolUse$")) | .key as $e | .value[]
		| .matcher as $m | .hooks[]
		| [$e, $m, (.args | last | sub("^.*/hooks/"; "hooks/")), (.if // "-"),
			(if (.args | index("PLUGINFINITY_FAIL_CLOSED=1")) then "closed" else "open" end)]
		| @tsv' "$CLAUDE_HOOKS"
}

# rules_for <event> <script> — the `if` rules of a script's entries, sorted,
# one per line.
rules_for() {
	claude_entries | awk -F'\t' -v e="$1" -v s="$2" '$1 == e && $3 == s { print $4 }' | sort
}

# bash_rule_matches <rule> <command> — Claude Code's test of a `Bash(<glob>)`
# rule against one command's words.
bash_rule_matches() {
	local glob="${1#Bash(}" text
	glob="${glob%)}"
	text=$(printf '%s' "$2" | tr -s ' \t' '  ')
	# shellcheck disable=SC2053 # the right side is the pattern
	[[ "$text" == $glob ]]
}

# path_rule_matches <rule> <absolute-path> — the two path rules the config
# uses, as the gitignore patterns they are. A rule this does not know fails
# the test, so a new rule has to be taught here.
path_rule_matches() {
	local rule="$1" path="$2"
	case "$rule" in
		*'(//**/.claude/cache/**)') [[ "$path" == */.claude/cache/* ]] ;;
		*'(//**/*.changeset/*.md)') [[ "$path" =~ \.changeset/[^/]+\.md$ ]] ;;
		*)
			echo "path_rule_matches: unknown rule $rule" >&2
			return 2
			;;
	esac
}

# claude_processes <event> <tool> <command-or-path> — how many hook processes
# Claude Code starts for the call: the entries whose matcher takes the tool
# and whose `if`, when set, matches.
claude_processes() {
	local event="$1" tool="$2" arg="$3" n=0 e m s rule closed
	while IFS=$'\t' read -r e m s rule closed; do
		[ "$e" = "$event" ] || continue
		[[ "$tool" =~ ^($m)$ ]] || continue
		case "$rule" in
			-) n=$((n + 1)) ;;
			"$tool("*)
				if [ "$tool" = Bash ]; then
					bash_rule_matches "$rule" "$arg" && n=$((n + 1))
				else
					path_rule_matches "$rule" "$arg" && n=$((n + 1))
				fi
				;;
		esac
	done < <(claude_entries)
	echo "$n"
}

# copilot_processes <event> <tool> — Copilot applies the matcher alone.
copilot_processes() {
	jq -r --arg e "$1" '.hooks[$e][] | .matcher' "$COPILOT_HOOKS" | {
		local n=0 m
		while IFS= read -r m; do
			[[ "$2" =~ ^($m)$ ]] && n=$((n + 1))
		done
		echo "$n"
	}
}

@test "the prefiltered entries carry exactly these rules" {
	[ "$(rules_for PostToolUse hooks/post-tool-use/commit-bash.sh | tr '\n' ' ')" = "Bash(*commit*) Bash(*gh pr *) " ]
	[ "$(rules_for PreToolUse hooks/pre-tool-use/commit-bash.sh | tr '\n' ' ')" = "Bash(*commit*) Bash(*gh pr *) " ]
	[ "$(rules_for PreToolUse hooks/pre-tool-use/biome-prefer-mcp.sh | tr '\n' ' ')" = "Bash(*bun*) Bash(*npm*) Bash(*turbo*) Bash(*yarn*) " ]
	[ "$(rules_for PreToolUse hooks/pre-tool-use/commit-fs.sh | tr '\n' ' ')" = "Edit(//**/.claude/cache/**) Read(//**/.claude/cache/**) Write(//**/.claude/cache/**) " ]
	[ "$(rules_for PostToolUse hooks/post-tool-use/changeset-validate-changeset.sh | tr '\n' ' ')" = "Edit(//**/*.changeset/*.md) Write(//**/*.changeset/*.md) " ]
}

@test "a rule names the one tool its entry's matcher names" {
	local e m s rule closed
	while IFS=$'\t' read -r e m s rule closed; do
		[ "$rule" = "-" ] && continue
		[ "${rule%%(*}" = "$m" ] || {
			echo "$s: rule $rule under matcher $m" >&2
			return 1
		}
	done < <(claude_entries)
}

@test "no fail-closed guard carries an if, and all eight are still closed" {
	local closed_count=0 e m s rule closed
	while IFS=$'\t' read -r e m s rule closed; do
		[ "$closed" = closed ] || continue
		closed_count=$((closed_count + 1))
		[ "$rule" = "-" ] || {
			echo "fail-closed $s carries $rule" >&2
			return 1
		}
	done < <(claude_entries)
	[ "$closed_count" -eq 8 ]
	# onFailure: block is written on the same eight entries.
	[ "$(jq '[.hooks.PreToolUse[].hooks[] | select(.onFailure == "block") | select(has("if") | not)] | length' "$CLAUDE_HOOKS")" -eq 8 ]
}

# The commit hooks no longer approve anything, so they no longer need every
# Bash call. Each one's filter is is-commit-related.sh: the post hook takes a
# commit or PR (no flag) or a gh pr segment (--pr), the pre hook --message.
@test "commit-hook rules are a superset of is-commit-related.sh, pre and post" {
	local accepted=0 cmd rule hit lib="$PLUGIN_DIR/builds/claude/hooks/lib/silk/is-commit-related.sh"
	while IFS= read -r cmd; do
		bash "$lib" "$cmd" >/dev/null || bash "$lib" "$cmd" --pr >/dev/null || bash "$lib" "$cmd" --message || continue
		accepted=$((accepted + 1))
		hit=0
		while IFS= read -r rule; do
			bash_rule_matches "$rule" "$cmd" && hit=1
		done < <(rules_for PostToolUse hooks/post-tool-use/commit-bash.sh)
		[ "$(rules_for PostToolUse hooks/post-tool-use/commit-bash.sh)" = "$(rules_for PreToolUse hooks/pre-tool-use/commit-bash.sh)" ]
		[ "$hit" -eq 1 ] || {
			echo "accepted by the script, matched by no rule: $cmd" >&2
			return 1
		}
	done <<'CMDS'
git commit -m "feat: add a thing"
git commit
git  commit	--amend --no-edit
  git commit -F /tmp/msg.txt
env GIT_AUTHOR_DATE=2026-01-01T00:00:00Z git commit -m "x"
env A=1 B=2 git commit --amend
gh pr create --fill
gh pr edit 12 --body-file body.md
gh  pr	create --title x
env GH_TOKEN=abc gh pr create --fill
bash /opt/silk/skills/commit-create/scripts/commit.sh /tmp/msg.txt
bash "/Users/a b/silk/skills/commit-create/scripts/commit.sh" msg.txt -- --amend
bash '/opt/silk/skills/commit-create/scripts/commit.sh' msg.txt
env GIT_AUTHOR_DATE=2026-01-01T00:00:00Z bash skills/commit-create/scripts/commit.sh msg.txt
cd x && gh pr create --body "hi"
GH_TOKEN=abc gh pr create --fill
git add -A && git commit -m "feat: x"
ls -la
git status
gh pr view 12
CMDS
	# The list really exercised the filter: 17 accepted, 3 refused.
	[ "$accepted" -eq 17 ]
}

@test "biome-reminder rules cover every package-manager spelling the script reads" {
	local cmd rule hit
	while IFS= read -r cmd; do
		hit=0
		while IFS= read -r rule; do
			bash_rule_matches "$rule" "$cmd" && hit=1
		done < <(rules_for PreToolUse hooks/pre-tool-use/biome-prefer-mcp.sh)
		[ "$hit" -eq 1 ] || {
			echo "matched by no rule: $cmd" >&2
			return 1
		}
	done <<'CMDS'
pnpm lint
pnpm run lint:fix
pnpm --filter @savvy-web/cli lint
npm run lint
yarn lint
yarn run lint:fix
bun lint
bun run lint
turbo run lint
turbo lint
npx turbo run lint
CMDS
}

@test "path rules cover what their scripts accept, in any checkout" {
	local p
	for p in /repo/.changeset/brave-lions.md /repo/.claude/worktrees/agent-1/.changeset/x.md /elsewhere/other/.changeset/y.md; do
		path_rule_matches 'Write(//**/*.changeset/*.md)' "$p"
		[[ "$p" =~ \.changeset/[^/]+\.md$ ]]
	done
	for p in /repo/.claude/cache/issues.json /repo/.claude/worktrees/agent-1/.claude/cache/a/b.json; do
		path_rule_matches 'Read(//**/.claude/cache/**)' "$p"
	done
	# `run`, because bats does not fail a test on a negated command.
	run path_rule_matches 'Write(//**/*.changeset/*.md)' /repo/src/index.ts
	[ "$status" -eq 1 ]
	run path_rule_matches 'Read(//**/.claude/cache/**)' /repo/src/index.ts
	[ "$status" -eq 1 ]
}

@test "Copilot gets every tool-event hook once, with no if" {
	[ "$(jq '[.. | objects | select(has("if"))] | length' "$COPILOT_HOOKS")" -eq 0 ]
	# Twelve PreToolUse hooks less biome-prefer-mcp, whose context Copilot
	# ignores (D12).
	[ "$(jq '.hooks.PreToolUse | length' "$COPILOT_HOOKS")" -eq 11 ]
	[ "$(jq '.hooks.PostToolUse | length' "$COPILOT_HOOKS")" -eq 2 ]
	# No (matcher, script) pair twice.
	[ "$(jq -r '.hooks | (.PreToolUse + .PostToolUse)[] | "\(.matcher) \(.bash)"' "$COPILOT_HOOKS" | sort | uniq -d | wc -l | tr -d ' ')" -eq 0 ]
	# The same scripts as Claude Code, event by event, but biome-prefer-mcp.
	local e
	for e in PreToolUse PostToolUse; do
		[ "$(jq -r --arg e "$e" '.hooks[$e][] | .bash | capture("/hooks/(?<s>[^\"]+)").s' "$COPILOT_HOOKS" | sort -u)" = \
			"$(claude_entries | awk -F'\t' -v e="$e" '$1 == e { sub("^hooks/", "", $3); print $3 }' | grep -v '^pre-tool-use/biome-prefer-mcp.sh$' | sort -u)" ]
	done
}

@test "hook processes per tool call on Claude Code" {
	local pre post
	# A plain Bash call: the four guards. It was seven, then five while
	# commit-bash.sh auto-allowed and had to see every call.
	pre=$(claude_processes PreToolUse Bash 'ls -la')
	post=$(claude_processes PostToolUse Bash 'ls -la')
	[ "$pre" -eq 4 ] && [ "$post" -eq 0 ]
	# A package-manager call adds the Biome reminder.
	[ "$(claude_processes PreToolUse Bash 'pnpm test')" -eq 5 ]
	# A commit or a PR adds the message check.
	[ "$(claude_processes PreToolUse Bash 'git commit -m "feat: x"')" -eq 5 ]
	[ "$(claude_processes PreToolUse Bash 'gh pr create --fill')" -eq 5 ]
	# A commit adds the post-commit check, through either commit path.
	[ "$(claude_processes PostToolUse Bash 'git commit -m "feat: x"')" -eq 1 ]
	[ "$(claude_processes PostToolUse Bash 'bash /opt/silk/skills/commit-create/scripts/commit.sh /tmp/m')" -eq 1 ]
	[ "$(claude_processes PostToolUse Bash 'gh pr create --fill')" -eq 1 ]
	# An Edit of an ordinary file: the two guards. It was four.
	pre=$(claude_processes PreToolUse Edit /repo/src/index.ts)
	post=$(claude_processes PostToolUse Edit /repo/src/index.ts)
	[ "$pre" -eq 2 ] && [ "$post" -eq 0 ]
	# A changeset still reaches the validator, a cache file the auto-allow.
	[ "$(claude_processes PostToolUse Write /repo/.changeset/brave-lions.md)" -eq 1 ]
	[ "$(claude_processes PreToolUse Read /repo/.claude/cache/issues.json)" -eq 2 ]
	[ "$(claude_processes PreToolUse Read /repo/src/index.ts)" -eq 1 ]
	# A GitKraken or GitHub MCP call: unchanged.
	[ "$(claude_processes PreToolUse mcp__github__push_files '')" -eq 3 ]
	[ "$(claude_processes PreToolUse mcp__plugin_gitkraken_gitkraken__git_push '')" -eq 3 ]
	[ "$(claude_processes PostToolUse mcp__github__push_files '')" -eq 0 ]
}

@test "hook processes per tool call on Copilot" {
	# Six less biome-prefer-mcp (D12).
	[ "$(copilot_processes PreToolUse Bash)" -eq 5 ]
	[ "$(copilot_processes PostToolUse Bash)" -eq 1 ]
	[ "$(copilot_processes PreToolUse Edit)" -eq 3 ]
	[ "$(copilot_processes PostToolUse Edit)" -eq 1 ]
	[ "$(copilot_processes PreToolUse mcp__github__push_files)" -eq 3 ]
}

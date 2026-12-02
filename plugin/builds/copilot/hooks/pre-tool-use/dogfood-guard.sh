#!/usr/bin/env bash
set -euo pipefail

# PreToolUse hook (matchers: Bash "git push" / "gh pr create" / "gh pr edit";
# the GitKraken MCP equivalents git_push / pull_request_create; the GitHub
# MCP server's create_pull_request / update_pull_request / push_files) --
# deny pushing or opening a PR while THIS repo's tree carries a machine-local
# dogfood link. See skills/dogfood/SKILL.md for the full protocol; this is
# the enforced half of its "no push / no PR while linked" discipline.
#
# The hazard is NOT publishing: pnpm-workspace.yaml is never published, and a
# published manifest carries registry ranges, with workspace:* transformed to
# exact versions by the package build. The real hazard is that a `file:../../`
# override in pnpm-workspace.yaml's overrides block resolves only on THIS
# machine -- every other clone, and any CI job that installs, fails to
# resolve the dependency and breaks.
#
# The decision is keyed on TREE STATE, not journal bookkeeping alone
# (savvy-web/systems#387 fixed a false-deny where journal role/phase denied a
# push on a tree with no override at all; savvy-web/systems#332 is the
# opposite failure this guard must not reopen -- a real override with no
# journal yet):
#   - `dev` branch: exempt unconditionally. It is a long-lived integration
#     branch, force-reset from main after every release, never merged INTO
#     anything; actions consumed from @dev are consumed as compiled bundles,
#     so nothing downstream installs and a file: override there is inert.
#   - a `file:`/`link:` override escaping the repo, found in
#     pnpm-workspace.yaml's `overrides:` block, on any other branch: DENY.
#     Only that block is scanned -- not pnpm-lock.yaml, whose link: paths are
#     importer-relative and include the repo's own healthy workspace links
#     (each workspace package linked by its directory), which a naive scan
#     over the lockfile would false-positive on for every clean checkout.
#   - no override, and a downstream journal's last valid line is in a
#     non-"unlinked" phase: allow, with a warning via additionalContext.
#   - no override, no journal (or nothing downstream/active): allow, silent.
#   - a downstream journal whose packagesDerived is explicitly false (closure
#     not yet derived -- unknown, not known-clean) in a non-"unlinked" phase,
#     on any branch but dev: DENY. packagesDerived is a three-state field --
#     absent (upstream journals, and downstream journals written before this
#     field existed) must NOT be treated as false.
#
# For `git push` (Bash) specifically, the tree scanned is the PUSHED REF's
# committed content, not always PROJECT_DIR's working tree (savvy-web/systems
# #603 follow-up 2): the working tree is wrong for both a `git push origin
# some-clean-branch` cut from a linked checkout (tsdoctor#213 -- falsely
# denies content that carries no override) and a linked branch pushed by name
# from an otherwise-clean checkout (falsely allows). Every parsed refspec's
# source is resolved (`git rev-parse --verify --quiet <src>^{commit}`) and
# compared against current HEAD; a source that resolves to something else is
# scanned via `git show <src>:pnpm-workspace.yaml` instead of the working
# tree, and the `dev` exemption applies to that refspec's PUSHED DESTINATION
# branch too, not only the currently checked-out branch. Multiple refspecs
# deny if ANY carries a local override. `HEAD`, no refspec at all, an
# unresolvable source, `--all`/`--mirror`/`--tags`, and a source matching
# current HEAD all fall back to the working-tree behavior above -- the safe
# direction whenever the parse is uncertain. `--delete`/`-d` pushes no
# content, so that push contributes nothing to scan.
#
# ONE decision covers the whole command string, so the command is split on
# shell control operators (`;`, `&`, `|`, newlines) and every guarded segment
# contributes to a single union of things to scan: each `git push` its
# resolved refs (or the working tree, per the fallbacks above), and each
# `gh pr create`/`gh pr edit` the working tree. The command is allowed
# without a scan only when every guarded segment was a delete or a
# dev-destination push. PR creation is judged on the working tree BY DESIGN
# -- it targets a branch already on the remote, so there is no local refspec
# to resolve -- which means a clean pushed ref chained with a PR from a linked
# tree still denies. The GitKraken/GitHub MCP equivalents are judged on the
# working tree the same way.
# When every refspec resolved to committed (non-working-tree) content that
# scanned clean, the packagesDerived:false deny above does not apply either
# -- that deny is about THIS TREE's unknown link state, and a ref already
# proven clean by content isn't that. The advisory context is kept either way.
#
# This is a TRIPWIRE, not a security boundary -- same posture as
# repos-bash-guard.sh/repos-mcp-guard.sh: best-effort command-string matching,
# not full shell parsing. Fails open, per the spec's explicit posture:
#   - no jq / malformed envelope / non-matching tool -> silent exit 0
#   - ".claude/dogfood/" missing, or no *.jsonl files inside it -> silent exit 0
#   - an unparseable tail line -> walk back to the previous line
#   - a journal with NO valid line at all -> skip that journal (logged via
#     hook_error) -- a corrupt journal must never brick every push in the repo
#
# The upstream role is NOT guarded here -- its branch is expected to go to PR
# mid-loop (the upstream-pr phase); see the skill's discipline section.
#
# No bypass flag. A genuinely wrong deny is corrected by appending a
# `correction` snapshot to the journal (the audit trail), not by routing
# around this hook.

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

hook_require_input

TOOL=$(hook_input tool_name)
[ -z "$TOOL" ] && exit 0

# git push, in any of its common shapes: plain, with global flags before the
# subcommand (-C dir, --no-pager, ...), with a value-bearing flag, or with
# remote/branch/--force-style arguments after it. Best-effort, not a full
# shell parse (documented miss, same posture as repos-bash-guard.sh).
GIT_PUSH_RE='(^|[^[:alnum:]_])git[[:space:]]+(-[A-Za-z-]+([[:space:]]+[^[:space:]]+)?[[:space:]]+)*push([[:space:]]|$)'
GH_PR_RE='(^|[^[:alnum:]_])gh[[:space:]]+pr[[:space:]]+(create|edit)([[:space:]]|$)'

applicable=0
IS_GIT_PUSH_BASH=0
TOOL_KIND="$TOOL"
silk_tool_is "$TOOL" Bash && TOOL_KIND=Bash
case "$TOOL_KIND" in
	Bash)
		COMMAND=$(hook_input tool_input.command)
		[ -z "$COMMAND" ] && exit 0
		if [[ "$COMMAND" =~ $GIT_PUSH_RE ]]; then
			applicable=1
			IS_GIT_PUSH_BASH=1
		fi
		if [[ "$COMMAND" =~ $GH_PR_RE ]]; then
			applicable=1
		fi
		;;
	mcp__*)
		# Unprefixed and plugin-namespaced GitKraken and GitHub servers; any
		# other MCP tool is not this guard's business.
		silk_mcp_split "$TOOL" || exit 0
		OP="$SILK_MCP_OP"
		case "$OP" in
			git_push|pull_request_create|create_pull_request|update_pull_request|push_files) applicable=1 ;;
		esac
		;;
	*)
		exit 0
		;;
esac

[ "$applicable" -eq 1 ] || exit 0

PROJECT_DIR=$(hook_project_dir)

# `dev` is exempt unconditionally -- see the header comment. Detached HEAD:
# `git rev-parse --abbrev-ref HEAD` returns the literal string "HEAD" there,
# not a branch name. We deliberately let that fall through to "not dev" (the
# safe direction) rather than special-casing it -- detached HEAD is never the
# long-lived dev branch this exemption exists for, and a non-repo
# PROJECT_DIR (rev-parse failing entirely) resolves the same way.
BRANCH=$(git -C "$PROJECT_DIR" rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")
[ "$BRANCH" = "dev" ] && exit 0

# The hazard is an ARTIFACT fact, not a bookkeeping one: a file:/link: path
# escaping this repo, authored in pnpm-workspace.yaml's `overrides:` block,
# resolves only on this machine. Scan ONLY that block -- not pnpm-lock.yaml.
# The lockfile's link: paths are importer-relative (a link:../../packages/...
# entry resolves inside the repo from its importer but would look like an
# escape if naively joined to the repo root) and include this repo's own
# healthy workspace links, which false-positive on every clean checkout.
# The overrides block is where the dogfood protocol authors its links
# (SKILL.md --init step 3), it is small, and its paths are root-relative.
#
# Each extracted line has a YAML comment stripped before matching, so
# commenting out a finished loop's override -- the obvious, more
# careful-looking alternative to SKILL.md --exit's "remove the entry" -- does
# not trip a permanent false deny. The strip is QUOTE-AWARE, not a bare
# `#`-to-end-of-line cut: a `#` only starts a comment when it is outside any
# '...'/"..." span AND is at line-start or preceded by whitespace, matching
# real YAML's rule. Quote-blindness would be the wrong direction to get
# wrong -- a naive whitespace-gated strip (no quote tracking) still truncates
# a legitimate quoted value like "weird #value file:../../x", deleting the
# override it was supposed to detect and turning a real link into a MISSED
# deny, which is worse than the false deny this fix exists to close. A
# backslash unconditionally consumes the next character without letting it
# flip quote state, so a value like "esc \" #v file:../../x" does not have
# its embedded `\"` mistaken for the closing quote (which would flip
# in-quote state early and expose the `#` as a comment start, stripping the
# override away).
#
# A flow-style block on the `overrides:` line itself
# (`overrides: {"@e/g": "file:../../x"}`) is scanned too: that line is kept
# from its first `{`.
LOCAL_OVERRIDE_RE='(file|link):(\.\./|/)'

# Extracted into a function (savvy-web/systems#603 follow-up 2) so the same
# quote-aware, comment-stripping overrides-block scan runs over EITHER the
# working tree's pnpm-workspace.yaml or a `git show <ref>:pnpm-workspace.yaml`
# snapshot of a pushed ref's committed content -- see the refspec-resolution
# block below for which one applies.
_overrides_block_has_local_link() {
	local content="$1" block
	block=$(awk '/^overrides:/{f=1; i=index($0, "{"); if (i) print substr($0, i); next} f && /^[a-zA-Z]/{f=0} f' <<< "$content" 2>/dev/null \
		| awk '
			{
				line = $0
				n = length(line)
				in_s = 0; in_d = 0
				out = ""
				for (i = 1; i <= n; i++) {
					c = substr(line, i, 1)
					if (c == "\\" && i < n) {
						out = out c substr(line, i + 1, 1)
						i++
						continue
					}
					if (c == "\047" && !in_d) { in_s = !in_s; out = out c; continue }
					if (c == "\"" && !in_s) { in_d = !in_d; out = out c; continue }
					if (c == "#" && !in_s && !in_d) {
						prev = (i == 1) ? "" : substr(line, i - 1, 1)
						if (i == 1 || prev ~ /[ \t]/) break
					}
					out = out c
				}
				print out
			}
		' 2>/dev/null || true)
	[ -n "$block" ] && grep -Eq "$LOCAL_OVERRIDE_RE" <<< "$block" 2>/dev/null
}

# The manifest fields a machine-local link can hide in: the dependency maps
# (the dogfood `linkType: "file"` shape), `pnpm.overrides`, npm `overrides`
# and yarn `resolutions`. Every string value under them, nested ones too.
_MANIFEST_SPECS_JQ='[.dependencies, .devDependencies, .optionalDependencies, .peerDependencies,
	.overrides, .resolutions, .pnpm.overrides] | map(select(type == "object")) | .[] | .. | strings'

# _spec_escapes <dir-in-repo> <spec> -- a file:/link:/portal: spec that
# resolves OUTSIDE the repo. A relative spec is resolved against the
# manifest's own directory, so a workspace package linking a sibling
# (`file:../b`) is not an escape; an absolute one always is.
_spec_escapes() {
	local dir="$1" spec="$2" p
	case "$spec" in
		file:* | link:* | portal:*) p="${spec#*:}" ;;
		*) return 1 ;;
	esac
	case "$p" in
		/*) return 0 ;;
		"" | \~*) return 1 ;;
	esac
	silk_normalize_path "/__repo__/${dir}/${p}"
	case "$_NORM" in
		/__repo__ | /__repo__/*) return 1 ;;
	esac
	return 0
}

# _tree_manifests_have_local_link <ref> -- the root package.json or a
# workspace package's has an escaping link. <ref> empty: the working tree
# (tracked and untracked-but-not-ignored files); else that committed ref.
# node_modules and test fixture directories are not manifests of this repo.
_tree_manifests_have_local_link() {
	local ref="$1" path json dir spec
	while IFS= read -r path; do
		[ -n "$path" ] || continue
		if [ -z "$ref" ]; then
			json=$(cat "${PROJECT_DIR}/${path}" 2>/dev/null || true)
		else
			json=$(git -C "$PROJECT_DIR" show "${ref}:${path}" 2>/dev/null || true)
		fi
		# Cheap pre-check: no local protocol anywhere, nothing to resolve.
		case "$json" in *'"file:'* | *'"link:'* | *'"portal:'*) ;; *) continue ;; esac
		dir="${path%package.json}"
		dir="${dir%/}"
		[ -n "$dir" ] || dir="."
		while IFS= read -r spec; do
			_spec_escapes "$dir" "$spec" && return 0
		done < <(jq -r "$_MANIFEST_SPECS_JQ" <<<"$json" 2>/dev/null || true)
	done < <(
		{
			if [ -z "$ref" ]; then
				git -C "$PROJECT_DIR" ls-files -co --exclude-standard 2>/dev/null || { [ -f "${PROJECT_DIR}/package.json" ] && echo package.json; }
			else
				git -C "$PROJECT_DIR" ls-tree -r --name-only "$ref" 2>/dev/null || true
			fi
		} | grep -E '(^|/)package\.json$' | grep -vE '(^|/)(node_modules|__test__|__tests__|__fixtures__|fixtures)/' || true
	)
	return 1
}

# Best-effort refspec resolution, `git push` (Bash) only -- gh pr create/edit
# and the GitKraken/GitHub MCP equivalents keep the working-tree-only
# behavior below unchanged: PR creation targets whatever branch is ALREADY on
# the remote, so there is no local refspec to parse, and the whole question
# this block exists to answer (which committed content is about to move) does
# not arise for them.
#
# The guard previously scanned only PROJECT_DIR's working tree, which is
# wrong in both directions (tsdoctor#213 and its mirror): `git push origin
# some-clean-branch` from a tree that currently carries a LOCAL override
# falsely denies a push of content that never carries it, and pushing a
# LINKED branch by name from an otherwise-clean checkout falsely allows.
#
# TARGETS_WORKTREE=1 (the default) means "reason about PROJECT_DIR's working
# tree", preserving every pre-existing code path (including uncommitted
# overrides denying, and the packagesDerived:false tree-state deny below).
# It flips to 0 only when EVERY refspec resolved to committed content other
# than the current HEAD branch -- at that point the working tree is simply
# not what is being pushed, and TARGETS_REF carries the resolved sources to
# scan instead (via `git show <src>:pnpm-workspace.yaml`).
TARGETS_WORKTREE=1
TARGETS_REF=()
if [ "$IS_GIT_PUSH_BASH" -eq 1 ]; then
	# ONE decision covers the whole command string, so every guarded action in
	# it has to be accounted for -- not just the first `git push`. Split on
	# shell control operators and newlines and let each segment contribute:
	# a `gh pr create|edit` segment needs the working tree; a `git push`
	# segment contributes its resolved pushed refs, or the working tree when
	# its target is uncertain. The union is scanned below. (Scoping the parse
	# to the first push alone let a clean first push -- or a dev/delete
	# exemption -- wave through a chained PR or a chained push of a linked
	# ref.) Best-effort, not a full shell parse: a quoted separator splits a
	# segment early, which at worst makes a push look unresolvable and falls
	# back to the working-tree scan -- more scanning, never less.
	TARGETS_WORKTREE=0
	SAW_PUSH=0
	CURRENT_SHA=$(git -C "$PROJECT_DIR" rev-parse --verify --quiet "HEAD^{commit}" 2>/dev/null || echo "")
	SEGMENTS=$(tr ';&|' '\n' <<< "$COMMAND")
	while IFS= read -r seg; do
		[[ "$seg" =~ $GH_PR_RE ]] && TARGETS_WORKTREE=1
		[[ "$seg" =~ $GIT_PUSH_RE ]] || continue
		SAW_PUSH=1
		# Anchor on the GIT_PUSH_RE match itself, not the first "push"
		# substring (which can sit inside an earlier commit message).
		REST="${seg#*"${BASH_REMATCH[0]}"}"
		MODE_FLAG=""
		REMOTE_SEEN=0
		REFSPECS=()
		# No pathname expansion during the word split: a refspec like
		# `feat/*` must stay a literal token, not expand against the cwd.
		set -f
		# shellcheck disable=SC2086
		set -- $REST
		set +f
		for tok in "$@"; do
			case "$tok" in
				--delete|-d) MODE_FLAG="delete" ;;
				--all|--mirror|--tags) MODE_FLAG="bulk" ;;
				-*) : ;;
				*)
					if [ "$REMOTE_SEEN" -eq 0 ]; then
						REMOTE_SEEN=1
					else
						REFSPECS+=("$tok")
					fi
					;;
			esac
		done

		if [ "$MODE_FLAG" = "delete" ]; then
			continue # a delete pushes no content
		elif [ "$MODE_FLAG" = "bulk" ] || [ "${#REFSPECS[@]}" -eq 0 ]; then
			# --all/--mirror/--tags, or no refspec (pushes the current
			# branch): reason about the working tree.
			TARGETS_WORKTREE=1
			continue
		fi
		for spec in "${REFSPECS[@]}"; do
			spec="${spec#+}" # strip a leading force prefix
			src="${spec%%:*}"
			if [[ "$spec" == *:* ]]; then dst="${spec#*:}"; else dst="$src"; fi
			[ -z "$src" ] && continue # ":branch" delete form -- no content pushed
			dst_name="${dst#refs/heads/}"
			# The `dev` exemption applies to the PUSHED destination too, not
			# only the current checkout (see header comment): a push whose
			# destination is dev carries no hazard regardless of source.
			[ "$dst_name" = "dev" ] && continue
			if [ "$src" = "HEAD" ]; then
				TARGETS_WORKTREE=1
				continue
			fi
			resolved_sha=$(git -C "$PROJECT_DIR" rev-parse --verify --quiet "${src}^{commit}" 2>/dev/null || echo "")
			if [ -z "$resolved_sha" ]; then
				# Unresolvable -- the safe direction is the existing
				# working-tree behavior, not silently skipping the scan.
				TARGETS_WORKTREE=1
			elif [ -n "$CURRENT_SHA" ] && [ "$resolved_sha" = "$CURRENT_SHA" ]; then
				# Same commit as the current HEAD branch -- reason about the
				# working tree, which also catches an uncommitted override
				# the pushed commit itself doesn't yet carry.
				TARGETS_WORKTREE=1
			else
				TARGETS_REF+=("$src")
			fi
		done
	done <<< "$SEGMENTS"

	# GIT_PUSH_RE matched the whole command but no single segment -- the
	# split lost it; fall back rather than guess.
	[ "$SAW_PUSH" -eq 0 ] && TARGETS_WORKTREE=1
	if [ "$TARGETS_WORKTREE" -eq 0 ] && [ "${#TARGETS_REF[@]}" -eq 0 ]; then
		# Every guarded action was a delete or a dev-destination push -- no
		# non-exempt content is being pushed and no PR is being opened.
		exit 0
	fi
fi

has_local_override=0
override_found_in=""

if [ "$TARGETS_WORKTREE" -eq 1 ]; then
	WS_FILE="${PROJECT_DIR}/pnpm-workspace.yaml"
	if [ -f "$WS_FILE" ] && _overrides_block_has_local_link "$(cat "$WS_FILE")"; then
		has_local_override=1
		override_found_in="worktree"
	elif _tree_manifests_have_local_link ""; then
		has_local_override=1
		override_found_in="worktree"
	fi
fi

if [ "$has_local_override" -eq 0 ] && [ "${#TARGETS_REF[@]}" -gt 0 ]; then
	for ref in "${TARGETS_REF[@]}"; do
		ref_content=$(git -C "$PROJECT_DIR" show "${ref}:pnpm-workspace.yaml" 2>/dev/null || echo "")
		if { [ -n "$ref_content" ] && _overrides_block_has_local_link "$ref_content"; } \
			|| _tree_manifests_have_local_link "$ref"; then
			has_local_override=1
			override_found_in="$ref"
			break
		fi
	done
fi

if [ "$has_local_override" -eq 1 ]; then
	if [ "$override_found_in" = "worktree" ]; then
		hook_deny "this tree carries a file:/link: dependency override pointing outside the repo, in pnpm-workspace.yaml's overrides or a package.json (dependencies, pnpm.overrides, overrides, resolutions) -- it resolves only on this machine, so pushing it breaks the install for every other clone and any CI job that installs. Run /silk:dogfood --exit to unlink first, or push to dev, which is exempt."
	else
		hook_deny "the ref being pushed (${override_found_in}) carries a committed file:/link: dependency override pointing outside the repo, in pnpm-workspace.yaml's overrides or a package.json -- it resolves only on this machine, so pushing it breaks the install for every other clone and any CI job that installs. Fix the override on that ref before pushing it, or push to dev, which is exempt."
	fi
	exit 0
fi

DOGFOOD_DIR="${PROJECT_DIR}/.claude/dogfood"
[ -d "$DOGFOOD_DIR" ] || exit 0

shopt -s nullglob
journals=("${DOGFOOD_DIR}"/*.jsonl)
shopt -u nullglob
[ "${#journals[@]}" -eq 0 ] && exit 0

# Tree is clean of overrides. The journal is now ADVISORY -- except for a
# downstream loop whose linked-package closure has not been derived yet,
# which is unknown rather than known-clean (savvy-web/systems#331).
advisory=""
for journal in "${journals[@]}"; do
	loop_id="$(basename "$journal" .jsonl)"

	# Walk the file bottom-up (awk reverses it -- portable across the
	# GNU/BSD `tac`-vs-`tail -r` split, and avoids bash4-only mapfile). The
	# first line that survives `jq -e` as an envelope frame (an object with a
	# string `at` and a string `event`) is the tail's last VALID snapshot, per
	# the journal's corrupt-tail-self-heals contract. That is @effected/jsonl's
	# rule -- the last valid ENVELOPE, not merely the last valid JSON -- and
	# the same predicate journal-append.sh and the dogfood-mail monitor use:
	# an unparseable line, or valid JSON that is not a frame, is skipped in
	# favor of the one before it.
	last_valid=""
	while IFS= read -r line; do
		[ -z "$line" ] && continue
		if jq -e 'type == "object" and (.at|type) == "string" and (.event|type) == "string"' >/dev/null 2>&1 <<< "$line"; then
			last_valid="$line"
			break
		fi
	done < <(awk '{ lines[NR] = $0 } END { for (i = NR; i >= 1; i--) print lines[i] }' "$journal" 2>/dev/null)

	if [ -z "$last_valid" ]; then
		hook_log "journal ${journal} has no valid JSONL line; skipping (fail-open)"
		continue
	fi

	role=$(jq -r '.role // empty' <<< "$last_valid")
	phase=$(jq -r '.phase // empty' <<< "$last_valid")
	# packagesDerived is a THREE-state field: absent (upstream journals, and
	# downstream journals written before this field existed) must NOT be
	# treated as false. Compare the explicit string form against "false" --
	# `.packagesDerived // false` would collapse absent into false and deny
	# on every pre-existing journal.
	derived=$(jq -r 'if has("packagesDerived") then (.packagesDerived | tostring) else "" end' <<< "$last_valid")

	[ "$role" = "downstream" ] || continue
	if [ -z "$phase" ] || [ "$phase" = "unlinked" ]; then
		continue
	fi

	if [ "$derived" = "false" ]; then
		# The deny is about THIS TREE's unknown link state. When every target
		# resolved to committed content already scanned clean above
		# (TARGETS_WORKTREE=0), that content is known, not unknown -- the
		# tree-state deny doesn't apply to a ref we've already proven clean.
		# Keep the advisory context either way.
		if [ "$TARGETS_WORKTREE" -eq 1 ]; then
			hook_deny "dogfood loop \"${loop_id}\" has not derived its linked-package closure yet (packagesDerived is false), so whether this tree is linked is unknown rather than known-clean. Derive the closure and append a correction snapshot before pushing, or push to dev, which is exempt."
			exit 0
		fi
		advisory="${advisory}${advisory:+, }${loop_id} (${phase}, closure not yet derived in the working tree)"
		continue
	fi

	advisory="${advisory}${advisory:+, }${loop_id} (${phase})"
done

if [ -n "$advisory" ]; then
	hook_context "Dogfood loop still open: ${advisory}. The tree carries no file:/link: overrides, so this push is allowed. If the loop is finished, run /silk:dogfood --exit to record the terminal unlinked snapshot."
fi

exit 0

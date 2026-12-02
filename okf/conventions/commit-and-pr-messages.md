---
type: Convention
title: Split commit messages and PR descriptions on document, not command
description: "Anything that becomes a conventional-commit subject (the commit message, the PR title, a proposed-squash-commit fence) follows the commit-create contract; PR description prose follows pr-body and is not held to the commit contract — load the matching skill before composing, not after a hook rejection."
status: draft
stale_after: 2027-03-12T00:00:00-04:00
tags: [tooling]
sources:
  - id: plugin-commit-messages
    resource: ../../plugin/hooks
  - id: claude-md
    resource: ../../CLAUDE.md
  - id: is-commit-related
    resource: ../../plugin/hooks/lib/silk/is-commit-related.sh
generated:
  by: okfit/claude-code
  at: 2026-12-02T17:45:43Z
x-okfit-integrity:
  generated:
    body: 5744aa755e11612a
---

# Split commit messages and PR descriptions on document, not command

The commit message and the PR description are one editorial system with a division of labor, not two independent formats — and the split is on DOCUMENT, not on command. `gh pr create --title --body` spans both documents in one invocation, so a single command routinely needs both skills. Both are skills the model loads (`user-invocable: false`); neither is a slash command.[^plugin-commit-messages]

## commit-create

Anything that is or becomes a conventional-commit subject — the commit message, the PR title, or the contents of a `proposed-squash-commit` fence inside a PR description — follows the [silk:commit-create](../modules/silk-plugin.md) contract: conventional commits, DCO signoff via `@savvy-web/commitlint`, type enum, TDD scope grammar, subject rules, and comma-separated `Closes` trailers. Load the skill BEFORE composing a commit message, not after a hook rejects one.[^claude-md]

Bodies stay short: the repo squash-merges, so a long commit body is discarded at merge. Write plain prose with no inline backtick code — commitlint rejects it. Depth belongs in the PR, not the commit.[^plugin-commit-messages][^claude-md]

## pr-body

PR description prose follows [silk:pr-body](../modules/silk-plugin.md) and is explicitly NOT held to the commit contract — only `plan-leakage` and `closes-trailer` gate it, so headers and fences are fine there. A PR body is a marker contract, not a template: several writers (a release action's regenerated managed region, humans, agents) share one description via HTML-comment markers, and the skill states which regions an agent owns versus which are rebuilt wholesale.[^plugin-commit-messages][^claude-md]

The two `Closes` spellings are both load-bearing and are NOT interchangeable: comma-joined on one line inside a `proposed-squash-commit` fence (because commitlint reads that fence as a commit message), and one bare `Closes #N` per line outside any fence (because GitHub's issue linker reads only that form — a reference inside a code fence is inert). The marker grammar is the [pr-body-contract](../interfaces/pr-body-contract.md) interface; this convention is the consumer-side half.[^plugin-commit-messages]

## The guard hooks

Two PreToolUse hooks route commit-shaped operations through `savvy commit hook pre-commit-message`, and neither approves anything: granting a permission is the user's call, made in the host's own permission rules, never a plugin's. `commit-bash.sh` (matches `Bash`; on Claude Code it starts only behind the `Bash(*commit*)` and `Bash(*gh pr *)` `if` rules) relays a `git commit` or `gh pr create`/`pr edit` that carries its message on the command line to the CLI. `commit-mcp.sh` relays the body of a pull request opened or edited through an MCP tool (GitHub `create_pull_request`/`update_pull_request`, GitKraken `pull_request_create`, whether the user configured the server or a plugin installed it as `mcp__plugin_<plugin>_<server>__<tool>`): it rewrites the call's title and body as a `gh pr create|edit --title … --body …` Bash envelope, so an MCP body gets the same check as a `gh` one. Both fail open: a CLI failure is logged and the call proceeds. A third PreToolUse hook, `commit-fs.sh`, only auto-allows `Read`/`Write`/`Edit` of the plugin's own cache under `<project>/.claude/cache/`; it normalizes the path first and never treats a path that climbs with `..` as in the project. A PostToolUse hook, `commit-bash.sh`, runs `savvy commit hook post-commit-verify` after a commit lands and relays its advice: a commitlint failure, an unsigned commit, a missing `Closes` trailer. Which commands count is one filter, `is-commit-related.sh`, shared by both `commit-bash.sh` hooks: `git commit`, `gh pr create`/`pr edit`, and `bash <path>/commit-create/scripts/commit.sh <file>` (the commit path the skill mandates), matched in any segment of a compound command (split quote-aware on `;`, `|`, `&`, `(` and newlines) after `env` and `VAR=value` prefixes are stripped, with heredoc bodies dropped first, since a command written into a file is not run. So `git add -A && git commit -m …` and `GH_TOKEN=… gh pr create` count. The post-commit check says nothing for a clean commit, and nothing for a run that committed nothing (an interrupted call, or `commit.sh` printing `COMMIT BLOCKED`), since it reads `HEAD` and would report on an older commit. A commit that follows a `cd`/`pushd` segment is deliberately not covered by the post-commit check: it lands in another tree, and the hook resolves the tree from the call's own directory, so it would check the wrong repository. The message check reads only the command text, so a `cd` does not matter to it. The PreToolUse message check leaves `commit.sh` out, because that script reads its message from a file and validates it itself.[^is-commit-related] After `gh pr create`, or `gh pr edit` with a body flag, in a Silk workspace, the PostToolUse hook also checks the body for the `<!-- silk-release:start -->` marker; a body without it gets a `<pr_body_standard>` note: load `pr-body`, rewrite the body with `gh pr edit` in the skill's format, and never copy an earlier PR's body, since many predate the standard.[^plugin-commit-messages] The three that check a message route through the single `savvy` bin. Never work around one of these hooks or disable a check to get a commit through — stop and report if something blocks you.[^plugin-commit-messages]

[^plugin-commit-messages]: `../../plugin/hooks` — the four commit guards: `pre-tool-use/commit-bash.sh`, `pre-tool-use/commit-mcp.sh`, `pre-tool-use/commit-fs.sh`, `post-tool-use/commit-bash.sh`
[^claude-md]: [CLAUDE.md](../../CLAUDE.md), "Commits"
[^is-commit-related]: `../../plugin/hooks/lib/silk/is-commit-related.sh` — which commands count; `--message` is the PreToolUse form, `--pr` prints the `gh pr` segment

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
  at: 2026-12-01T07:45:44Z
x-okfit-integrity:
  generated:
    body: 6f7f0d7b652d4d0b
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

Three PreToolUse hooks route commit-shaped operations through `savvy commit hook pre-commit-message`: `commit-bash.sh` (matches `Bash`, auto-allowing safe read-only commands and routing commit-related ones — `git commit`, `gh pr create`/`pr edit` — through the CLI gate), `commit-mcp.sh` (the same for GitKraken/GitHub MCP operations, whether the user configured the server or a plugin installed it as `mcp__plugin_<plugin>_<server>__<tool>`), and `commit-fs.sh` (message files written to disk via `Read`/`Write`/`Edit`). A PostToolUse hook, `commit-bash.sh`, runs `savvy commit hook post-commit-verify` after a commit lands and relays its advice: a commitlint failure, an unsigned commit, a missing `Closes` trailer. It covers three commands, bare or behind `env VAR=…` and only at the start of the command: `git commit`, `gh pr create`/`pr edit`, and `bash <path>/commit-create/scripts/commit.sh <file>`, the commit path the skill mandates. It says nothing for a clean commit, and nothing for a run that committed nothing (an interrupted call, or `commit.sh` printing `COMMIT BLOCKED`), since the check reads `HEAD` and would report on an older commit. `cd <repo> && bash …/commit.sh <file>` is deliberately not covered: the hook resolves the tree from the call's own directory and would check the wrong repository. The PreToolUse message check leaves `commit.sh` out, because that script reads its message from a file and validates it itself.[^is-commit-related] All four route through the single `savvy` bin. Never work around one of these hooks or disable a check to get a commit through — stop and report if something blocks you.[^plugin-commit-messages]

[^plugin-commit-messages]: `../../plugin/hooks` — the four commit guards: `pre-tool-use/commit-bash.sh`, `pre-tool-use/commit-mcp.sh`, `pre-tool-use/commit-fs.sh`, `post-tool-use/commit-bash.sh`
[^claude-md]: [CLAUDE.md](../../CLAUDE.md), "Commits"
[^is-commit-related]: `../../plugin/hooks/lib/silk/is-commit-related.sh` — which commands count; `--message` is the PreToolUse form

---
"@savvy-web/ai-plugins": minor
---

## Features

* A new PostToolUse note fires when a `gh pr create` or `gh pr edit` body lacks the silk-release managed region.
* A pull request opened or edited through a GitHub or GitKraken MCP tool now gets the same PR-body message check as one opened with `gh`.
* On GitHub Copilot the savvy-mcp fallback is pinned to the release this plugin was built against, and skills and agents tell the model to pass `cwd`.

## Bug Fixes

* The plugin no longer auto-approves Bash commands, GitHub or GitKraken MCP calls. The old matcher approved compound commands such as `ls && rm -rf ~/x`, force pushes and PR writes without a permission prompt. Your own permission rules now decide every call.

* Path guards normalize paths, so `..` and `./` segments no longer slip past the `.repos/` write guard or the cache auto-allow.
* The direct-Biome deny catches runner flags, `xargs`, `bash -c` and `node` routes.
* Commit and PR checks match a `git commit` or `gh pr` anywhere in a chained command, after `cd` or a `VAR=` prefix.
* The dogfood push guard sees flow-style overrides and `file:` or `link:` specs in manifests.
* Every fail-closed guard reads GitHub Copilot's native hook payload.
* The vendored-repos sync runs once at session start, not on resume or compact, and a timeout kills its whole process tree.
* Session markers live in the plugin data directory, not in `~/.claude/session-env`.
* The Biome language server prefers the project's own Biome.
* The changeset-manager and turborepo agents can run only the commands their instructions allow.
* The Copilot build no longer registers hooks whose output Copilot ignores.
* Session-start context is one block instead of three, and shorter. A slow `savvy` CLI at session start is killed after five seconds instead of costing that block.

## Documentation

* `commit-create` documents that the pre-commit hook stamps staged okf concepts.
* The changeset skills name the CLI fallback for when `changeset_validate` is not in a subagent's tools.
* `pr-body` is stated as the only PR-body standard.
* The `changeset-config` skill is merged into the `changeset` skill. Questions about `.changeset/config.json` now load `changeset`.

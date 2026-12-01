---
"@savvy-web/ai-plugins": minor
---

## Bug Fixes

### Git and GitHub MCP Guards Cover Plugin-Installed Servers

- The commit, vendored-repos and dogfood guards now match a GitKraken or GitHub MCP server installed as a plugin, whose tools are named `mcp__plugin_<plugin>_<server>__<tool>`. Before, a push from a linked dogfood tree or a write under `.repos/` through such a server ran unguarded.
- The Biome reminder no longer contradicts the Biome deny guard. It speaks only for a package script that runs Biome, and says the script works.
- The `dogfood` skill's two script commands resolve on both hosts.

## Features

### Subagent Pruning and Delegation Guidance at Session Start

- The session-start orientation now tells the main agent to shut down a subagent as soon as it reports unless it will be retasked, and to check for finished subagents before ending a turn. In iTerm2 with `it2` it also tells the agent to close each finished or failed subagent's pane itself.
- It also reminds the agent to give each subagent the model and effort its task needs.

### Fewer Hook Processes per Tool Call

- Hook entries carry `if` prefilters on Claude Code. A plain `Bash` call starts 5 hook processes (was 7), an `Edit` 2 (was 4) and a `Read` 1 (was 2). The fail-closed guards stay unfiltered, and Copilot is unchanged.
- The post-commit check for an unsigned commit or a missing `Closes` trailer now runs for commits made through the `commit-create` skill's `commit.sh`. It prints nothing for a clean commit.

### Smaller Skill Listing

- The skill listing is 1,701 characters on Claude Code (was 9,009) and 1,725 on Copilot (was 7,172), with 9 and 8 model-invocable skills (were 15 and 14).
- The internal `config`, `dependencies`, `update`, `merge` and `delete` skills are now reference pages of the `changeset` skill, and `status` is part of `changeset-style`. None was a slash command. On Copilot the `changeset-manager` agent can now read them, where it could not load them as skills.
- The `dogfood`, `repos` and `commit-create` skills are routers over reference pages.

### Session Start Is Scoped to Silk Projects

- The orientation and startup hooks print nothing in a project that does not use `@savvy-web/silk`, and the startup hook's text in a Silk project is shorter.

## Documentation

- The `turbo` skill states the current catalogs: `catalog:lint` and `catalog:silk` from Silk, `catalog:effected` for Effect and the build toolchain, and `catalog:vitest` for Vitest and Vite, each with a `:peers` companion.
- No skill description claims to auto-load, and `commit-create` and `pr-body` are described as skills to load, not slash commands.

## Maintenance

- Both builds are regenerated with `pluginfinity` 0.6.0. A new test suite parses every built hook script under macOS's stock bash 3.2.

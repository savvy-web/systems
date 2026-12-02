---
type: Limitation
title: The Copilot build of silk drops context nudges, monitors and project discovery
description: "On GitHub Copilot the silk plugin's denies work, but PreToolUse advice, the Stop changeset nudge, the monitors and the it2 skill do not exist, savvy-mcp cannot learn the project so every call must pass cwd, and session values never reach the model's shell."
status: draft
x-okfit-bounds: ../modules/silk-plugin.md
tags: [tooling, compat]
sources:
  - id: copilot-build
    resource: ../../plugin/builds/copilot
  - id: config
    resource: ../../plugin/pluginfinity.config.ts
generated:
  by: okfit/claude-code
  at: 2026-12-02T17:45:43Z
x-okfit-integrity:
  generated:
    body: c72f2e5f4babf89f
---

# The Copilot build of silk drops context nudges, monitors and project discovery

This bounds [silk-plugin](../modules/silk-plugin.md) on GitHub Copilot. The Claude Code build is unaffected by everything below.

## What does not work, and what a Copilot user sees

- **PreToolUse context is ignored.** Copilot honours no `additionalContext` on PreToolUse, so the dogfood-guard "loop still open" advisory and pre-commit-message advice that is not a deny are silent; the build reports the dogfood-guard one as a `hook-output-ignored` note. The `biome-prefer-mcp` nudge, which only ever answers with that context, is not shipped to Copilot at all. Every deny still works.[^copilot-build][^config]
- **No Stop changeset nudge.** It answers only with a `systemMessage`, which Copilot has none of, so the Copilot build registers no Stop hook.[^config]
- **No monitors.** Copilot has no monitor mechanism, so the build omits `dogfood-mail` and `gitmodules-drift` (two `monitor-omitted` notes). Drift and new dogfood mail are found only by asking.[^config]
- **NotebookEdit has no Copilot tool.** Copilot's build maps no tool to `NotebookEdit`, so the `repos-fs-guard` and `env-file-guard` matchers name it only for Claude Code; on Copilot those entries guard the file tools Copilot does have.[^copilot-build]
- **No `it2` skill**, which is Claude-only (`targets: { copilot: false }`). The dogfood skill still describes its optional it2 transport on Copilot, since that drives the `it2` CLI directly and needs no skill; in place of the monitor paragraph it says nothing watches the mailbox on this host and to run `--status` to find new mail.[^copilot-build]
- **Agents cannot load skills.** `Skill`, `AskUserQuestion` and `SendMessage` are dropped from both agents' tools. `changeset-manager` therefore reads its five reference pages through page links in its body, which the Copilot build renders as "the `changeset` skill's `references/<page>.md`".[^copilot-build]
- **savvy-mcp starts in the plugin root, so the model must pass `cwd`.** Copilot gives an MCP server no project (see [copilot-plugin-host-environment](../measurements/copilot-plugin-host-environment.md)). The orientation's `<mcp_cwd>` note, both agents and the `changeset`, `changeset-style`, `repos` and `turbo` skills tell the model to pass the project root as `cwd` to every tool. `cwd` selects the workspace each call runs against; a workspace-bound call that omits it, with the server's own directory not a workspace, fails with a "pass cwd set to the project root" error rather than reading the wrong tree (see [savvy-mcp-tools](../interfaces/savvy-mcp-tools.md)).[^copilot-build]
- **Session values reach hooks and `list.sh`, not the model's shell.** Copilot has no `CLAUDE_ENV_FILE`, so a command the model runs by hand does not see `SILK_PACKAGE_MANAGER` (the `env-shell-unsupported` note).[^copilot-build]
- **No `if` prefilter.** Copilot's hooks file has no `if`, so every hook starts a process on each matcher hit and filters in the script: a plain Bash PreToolUse call starts five hook processes there against four on Claude Code. The build gives Copilot each hook once through `copilot.hooks`, so nothing runs twice and no behaviour differs.[^config]
- **Agent and skill tool grants are wider.** Copilot has no per-command Bash rules, so `Bash(git *)`-style grants become a whole-`Bash` grant.[^copilot-build]

## Why that is acceptable

Every gap is a missing host capability, not a silk defect, and none weakens a guard: the fail-closed denies hold on both hosts. The Claude build, which most users run, keeps full fidelity.

## Not yet verified live

These are pluginfinity's documented assumptions, not observations: whether Copilot reports other servers' MCP tools under the `mcp__github…`/`mcp__gk…` names the `commit-mcp`, `repos-mcp-guard` and `dogfood-guard` matchers expect; whether a Copilot model substitutes the `<skill base directory>` placeholder `{{skill_dir}}` renders; whether it follows the `cwd` instruction; whether it follows a rendered page link from an agent body to the skill's `references/` page; and whether Copilot hook input always carries an absolute `cwd`. Each needs a live Copilot session to settle.[^copilot-build]

[^copilot-build]: `../../plugin/builds/copilot`
[^config]: `../../plugin/pluginfinity.config.ts`

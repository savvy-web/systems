---
type: Convention
title: Run Biome only through biome_check or the three sanctioned root scripts
description: "Direct Biome invocation (bare, path-prefixed, npx/bunx/dlx, pnpm exec, runner flags, node, xargs, sh -c, sudo/env-wrapped) is denied by biome-direct-deny because it skips this repo's config and can corrupt read-only .repos/** vendored submodules; use mcp__plugin_silk_savvy-mcp__biome_check or pnpm lint / lint:fix / lint:fix:unsafe."
status: draft
stale_after: 2027-03-12T00:00:00-04:00
tags: [tooling, security]
sources:
  - id: plugin-biome
    resource: ../../plugin/hooks/pre-tool-use/biome-direct-deny.sh
  - id: plugin-biome-nudge
    resource: ../../plugin/hooks/pre-tool-use/biome-prefer-mcp.sh
  - id: claude-md
    resource: ../../CLAUDE.md
generated:
  by: okfit/claude-code
  at: 2026-12-02T17:45:43Z
x-okfit-integrity:
  generated:
    body: 2518112eaf5b8887
---

# Run Biome only through biome_check or the three sanctioned root scripts

Reach Biome through one of three channels the [silk-plugin](../modules/silk-plugin.md) wires, each suited to a different intent: the Biome LSP for automatic in-loop diagnostics (feedback only, cannot apply fixes), the `mcp__plugin_silk_savvy-mcp__biome_check` MCP tool for structured execution with fixes (see [savvy-mcp-tools](../interfaces/savvy-mcp-tools.md)), or one of the three sanctioned root scripts — `pnpm lint`, `pnpm lint:fix`, `pnpm lint:fix:unsafe` — run through any package manager. Every other Bash route is denied.[^plugin-biome]

## Why direct invocation is denied, not merely nudged

`biome-direct-deny` denies every command that directly reaches the Biome binary: bare, path-prefixed, `exec`, `npx`/`bunx`/`dlx`, `pnpm exec`, `sudo`/`env`-wrapped, or the scoped `@biomejs/biome` package; behind package-manager runner flags (`-C <dir>`, `--filter`, `-F`, `-r`, `-w`, `npx --yes`); run as `node …/biome`; fed through `xargs biome`; or inside a `bash`/`sh`/`zsh`/`dash -c` script, checked segment by segment up to two levels deep — with the three sanctioned scripts as the only exception. Its deny message names the Biome MCP tool as the running host spells it (`mcp__plugin_silk_savvy-mcp__biome_check` on Claude Code, `savvy-mcp-biome_check` on Copilot). The reason is corruption, not tidiness: a direct invocation does not resolve this repo's Biome config, so it walks into `.repos/**` read-only vendored submodules and can corrupt them or die on `EACCES`. Package-manager SCRIPTS are left alone regardless of name (`pnpm --filter <pkg> lint`, `pnpm -r lint`, `turbo run lint`) because a script invocation resolves `package.json` before anything runs, so it always carries the repo's config.[^plugin-biome]

Never work around this hook or "fix" a config-resolution error it surfaces by editing the Biome config — see the transient-race note below.

## `npx biome` is a false green

`npx biome` resolves to an unrelated npm package (`0.3.3`) that no-ops and exits 0 — it does not run real Biome and does not check anything, even though the command reports success. Real Biome prints `Version: 2.5.9`. This makes the bare/npx route not just denied but actively misleading if it were ever allowed to run.[^claude-md]

## The resolve-configuration race is transient, not a config bug

`pnpm lint` resolves the shared Biome config through silk's `./biome` export, which points at the source file `public/biome/silk.json`, so no build has to finish before the config resolves (see [workspace-source-links](workspace-source-links.md)).[^claude-md]

## The nudge is separate from the deny

`biome-prefer-mcp` speaks only for a package-manager or turbo script whose body in the project's root `package.json` mentions `biome` (`pnpm lint`, `npm run lint:fix`). Once per session it sends a reminder that the script works and that `biome_check` returns typed diagnostics for the next fix pass. It emits no `permissionDecision`, so it never blocks. On Claude Code the hook starts only for a Bash call whose command words name `npm`, `yarn`, `bun` or `turbo` (an `if` prefilter; `*npm*` covers pnpm), so a script named only inside a heredoc body draws no reminder there. It says nothing about a direct invocation, or about a script literally named `biome`: `biome-direct-deny` owns those, so no command draws a deny and a reminder together, which `plugin/__test__/pre-tool-use-biome-prefer-mcp.bats` pins. The reminder is suppressed inside a dispatched subagent (no `biome_check` tool there means it would be a dead end). The Copilot build does not ship this hook at all, since Copilot ignores PreToolUse context. Biome's language server itself (`bin/biome-lsp.sh`) prefers the project-local `node_modules/.bin/biome`, the version the project pins, and falls back to a global `biome` on `PATH`.[^plugin-biome-nudge]

[^plugin-biome]: `../../plugin/hooks/pre-tool-use/biome-direct-deny.sh` — the deny hook; its nudge counterpart is `biome-prefer-mcp.sh` in the same directory
[^plugin-biome-nudge]: `../../plugin/hooks/pre-tool-use/biome-prefer-mcp.sh`
[^claude-md]: [CLAUDE.md](../../CLAUDE.md), "Key Commands"

# @savvy-web/ai-plugins

`@savvy-web/ai-plugins` is the pluginfinity source of the `silk` agent plugin. `pluginfinity build` turns it into two committed plugins: `builds/claude/` (Claude Code) and `builds/copilot/` (GitHub Copilot). It is private and never published to npm, and it is the only plugin source: the Claude marketplace installs `builds/claude/`, the Copilot marketplace `builds/copilot/`. It owns workflow only — commits, changesets, PR bodies, dogfood, vendored repos, Biome and read-only turbo inspection; builds and TSDoc are the effected kit's, so it carries no build or tsdoc skill, TSDoc agent or `issues.json` monitor. Claude Code gets two monitors (`dogfood-mail`, `gitmodules-drift`); Copilot gets none.

## Key surface

- **Edit the source, never `builds/`.** The source is `pluginfinity.config.ts` (manifest, hooks, MCP/LSP servers, monitors, session env), `skills/`, `agents/`, `hooks/`, `bin/`, `monitors/` and `scripts/`. After any change, rebuild and commit `builds/` in the same commit: `build:check` fails on any byte or mode difference. Never format or lint-fix `builds/**`. A directory named like an ignored output dir (`build`, `dist`) needs its own `.gitignore` exception, in source and both builds.
- **Commands.** Root `pnpm test:hooks` runs `NODE_OPTIONS= bash plugin/__test__/run-tests.sh` (blanked so the workspace's `--import=tsx` does not reach the monitor suites' temp cwd, where `tsx` cannot resolve), which builds, shellchecks the built scripts of both targets, runs bats on both hosts and finishes with `build --check`. In this package, `pnpm run build:check` is the drift check alone and `pnpm run validate` is `pluginfinity validate`. `pnpm build` also rebuilds it through turbo (the package's single `build` script). The `pr-body` skill drift test (`__test__/pr-body-skill-sync.test.ts`) runs under `pnpm test`.
- **Versioning.** Independent of `@savvy-web/silk`. Write a changeset for `@savvy-web/ai-plugins`; its `versionFiles` bump both built manifests. Never hand-bump `package.json` or a built `plugin.json`, nor the `SAVVY_MCP_VERSION` pin in `bin/start-mcp.sh`: `build` stamps it from `packages/mcp/package.json` (`scripts/stamp-mcp-version.mjs`), `build:check` fails when it is behind. The release PR does NOT restamp it (its bot runs no plugin build, #940), so after an mcp release the pin trails by one version until the next local `pnpm build`; that is accepted, and the bats suite fails only on a pin ahead of `packages/mcp/package.json`.
- **The plugin name `silk` is load-bearing**, as are the `savvy-mcp` server key and the `biome` LSP key. Claude names the tools `mcp__plugin_silk_savvy-mcp__<tool>`, and skills, agents and hooks spell them that way.
- **Hooks run on pluginfinity's library.** Mark a guard `failClosed: true`, declare session variables in the config's `env` (never `SILK_PROJECT_DIR`), and test every hook and script on both targets. A hook that is not a guard may take `if` rules (Claude Code's prefilter) in `pluginfinity.config.ts`: they must be a superset of the script's own filter, the script keeps that filter, and a `failClosed` guard takes none. `__test__/hook-prefilters.bats` pins the rules and the hook processes each tool call starts.

## Design

Load for the layout, the build/test/release model, the two hosts and the capability map:
→ `@../okf/modules/silk-plugin.md`
Load when working anywhere in this package.

The editing rule and the rules for hooks, scripts, skills and tests:
→ `@../okf/conventions/edit-plugin-source-not-builds.md`
→ `@../okf/conventions/plugin-authoring.md`
Load before editing any source file or `__test__/` suite.

Why one source for two hosts, and why the package versions on its own:
→ `@../okf/decisions/adopt-pluginfinity-one-source-two-hosts.md`
→ `@../okf/decisions/ai-plugins-versions-independently.md`
Load before changing the build model, `versionFiles` or the marketplace wiring.

What the Copilot build cannot do, and how its marketplace pin moves:
→ `@../okf/limitations/copilot-plugin-host-gaps.md`
→ `@../okf/interfaces/copilot-plugin-marketplace.md`
Load when a change touches host-specific behaviour, `targets` frontmatter, or `.github/plugin/marketplace.json`.

How the Claude build compared with the retired hand-written plugin, and what the hosts give a plugin process:
→ `@../okf/measurements/claude-build-fidelity-against-legacy-plugin.md`
→ `@../okf/measurements/claude-code-plugin-process-environment.md`
→ `@../okf/measurements/copilot-plugin-host-environment.md`
Load when a behaviour difference from the pre-pluginfinity plugin is suspected, or when relying on a host environment variable.

Traps:
→ `@../okf/gotchas/markdownlint-fix-renumbers-host-block-lists.md` — load before writing a host block inside a list.
→ `@../okf/gotchas/gitignore-build-rule-hides-plugin-build-skill.md` — load before adding a skill or directory under `plugin/`, or trusting `build --check` to prove a file is committed.
→ `@../okf/gotchas/pkill-monitor-kills-every-session.md` — load before stopping a monitor.
→ `@./skills/dogfood/references/it2-transport.md` (its "Doorbell on `--send`" rule) — load when touching the dogfood doorbell.

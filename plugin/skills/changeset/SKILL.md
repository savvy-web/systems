---
name: changeset
description: >-
  Use when a branch needs a changeset or the pending ones need work: create,
  reconcile, squash, validate, preview or list them. Also when editing or
  explaining .changeset/config.json: versionFiles, additionalScopes, the
  changelog tuple.
argument-hint: "--create | --squash | --list | --preview | --check [mode flags]"
allowed-tools: Agent, mcp__plugin_silk_savvy-mcp__changeset_validate, mcp__plugin_silk_savvy-mcp__changeset_preview, mcp__plugin_silk_savvy-mcp__changeset_inspect, Bash(bash *changeset/scripts/list.sh*)
targets:
  copilot:
    allowed-tools: Agent, mcp__plugin_silk_savvy-mcp__changeset_validate, mcp__plugin_silk_savvy-mcp__changeset_preview, mcp__plugin_silk_savvy-mcp__changeset_inspect, Bash
---

# Changeset (router)

<!-- pluginfinity:only copilot -->
Pass `cwd`, the absolute path of the project root, to every savvy-mcp tool you call. On this host the server starts in the plugin directory. A call without `cwd` reads the wrong tree.
<!-- /pluginfinity:only -->

The user invoked `{{skill changeset}}` with arguments: `$ARGUMENTS`

Parse the leading flag off `$ARGUMENTS` and dispatch per the table below. Everything after the leading flag is mode-specific arguments — pass it through verbatim to whichever tool or agent handles that mode.

## Dispatch table

| Flag | What to do |
| --- | --- |
| `--create` | Dispatch the `changeset-manager` agent (`subagent_type: {{agent changeset-manager}}`) in **create** mode. Pass the remaining arguments (`--require`, `--package <name>`, `--bump patch\|minor\|major`, `--dry-run`) through verbatim. |
| `--squash` | Dispatch the `changeset-manager` agent (`subagent_type: {{agent changeset-manager}}`) in **squash** mode. Pass the remaining arguments (`branch\|all`, `--package <name>`, `--dry-run`) through verbatim. |
| `--check` | Call the `{{tool mcp__plugin_silk_savvy-mcp__changeset_validate}}` MCP tool directly. No CLI script — this mode owns validation itself. |
| `--preview` | Call the `{{tool mcp__plugin_silk_savvy-mcp__changeset_preview}}` MCP tool directly. |
| `--list` | Run `bash "{{skill_dir}}/scripts/list.sh"` and summarize its output. |

With no leading flag, choose the mode from the [phrase table](#no-recognized-flag) at the end. The default is create.

## --create: create / reconcile

Dispatch the `changeset-manager` agent in **create** mode. The agent owns the discover-and-decide logic — your job is to hand off the arguments verbatim and report the agent's result back to the user.

Use the `{{tool Agent}}` tool with `subagent_type: {{agent changeset-manager}}` and a prompt that includes:

1. **Mode**: `create`
2. **Arguments received from the user**: the remainder of `$ARGUMENTS` after `--create`
3. **Reminder**: apply the exclusion rules (AI context documents, internal design docs, trivial doc tweaks alongside code, behavior-neutral config) and the depth guidance from the agent's system prompt. The goal is release documentation, not a changelog of the diff.

The agent knows the flags (`--require`, `--package <name>`, `--bump patch|minor|major`, `--dry-run`). Do not interpret them yourself.

If no mode flags remain, the agent runs with full discretion: it discovers what exists, diffs against the base branch, classifies the work, and acts on its own judgment. It will ask only when ambiguity affects the public release surface.

When the agent finishes, surface its report to the user: files created/updated/deleted, packages classified and their assigned bump types, categories of change deliberately skipped, and any questions the agent needed to ask. Do not editorialize the result — the agent's own summary is the source of truth.

## --squash: consolidate

Dispatch the `changeset-manager` agent in **squash** mode. Hand off the arguments verbatim. The agent owns the merge mechanics — your job is the handoff and the report-back.

Use the `{{tool Agent}}` tool with `subagent_type: {{agent changeset-manager}}` and a prompt that includes:

1. **Mode**: `squash`
2. **Arguments received from the user**: the remainder of `$ARGUMENTS` after `--squash`
3. **Explicit rule**: if the requested scope (`branch` or `all`) finds nothing to squash, the agent must report that and stop. It must **not** silently widen the scope.

The agent knows the arguments (`branch`, the default, or `all`; `--package <name>`; `--dry-run`). Do not interpret them yourself.

Two changesets can squash only if their package-to-bump-type mappings are identical. The agent groups by that mapping, then merges content section-by-section.

When the agent finishes, report: groups squashed (sources → target filename), files removed, files created, anything skipped (single-member groups, `--package` filter exclusions, branch-scope yielded nothing). If the scope yielded nothing, pass the agent's report through without paraphrasing as "no work to do" — the user may want to retry with `all`.

## --check: validate

Call the `{{tool mcp__plugin_silk_savvy-mcp__changeset_validate}}` MCP tool. It returns typed CSH001–CSH005 diagnostics — no stdout to parse, no bundled CLI script involved.

Present the diagnostics grouped by file: rule code, message, and location. If there are no violations, report that every changeset passed. If `.changeset/` has no pending files, report "nothing to validate."

Do not attempt to validate changesets by hand as a fallback if the tool errors — report the error; the MCP tool is the source of truth and a hand-rolled check would diverge from the CLI's actual rules. If the tool is not in your tool list, run the CLI check the [style guide](pluginfinity://skill/changeset-style/SKILL.md#structural-rules) names instead.

## --preview: render the CHANGELOG

Call the `{{tool mcp__plugin_silk_savvy-mcp__changeset_preview}}` tool. Pass `cwd` to target a workspace other than the current directory. This is read-only; nothing is written.

The tool runs the real changesets release engine against the pending `.changeset/` files in a throwaway directory and returns:

- `releases[]` — per package: `name`, `type` (major/minor/patch), `oldVersion`, `newVersion`, `changesetIds`, and `changelogEntry` (the rendered, transformed CHANGELOG block, dependency tables included).
- `changesets[]` — the parsed pending changesets.
- `preMode` — the pre-release mode, if active.

Read `releases[]` from `structuredContent` and present it as a "Version bumps" table (package, old version, new version), then each package's `changelogEntry` as its release notes — the tool no longer renders that transcript itself; `content[0].text` is just the same object serialized as JSON. If they ask for detail on a specific package, read that package's `changelogEntry` directly. If `releases` is empty, report "No pending changesets" and stop.

> **Preview reflects the working tree.** Changeset files are not yet committed, so author and PR links won't resolve until release. `savvy changeset version` run at this same point has the identical gap, so content and ordering match what ships.

## Deleting a changeset file

When [deleting a changeset](references/delete.md) reaches its delete step, run:

```bash
bash "{{skill_dir}}/scripts/delete.sh" <filename>.md [<filename>.md ...]
```

## --list: overview

Use the Bash tool:

```bash
bash "{{skill_dir}}/scripts/list.sh"
```

The script:

- Resolves project dir and package manager the same way the other plugin scripts do.
- Invokes `<pm> exec changeset status --output=<tmpfile>` to capture structured JSON.
- Pass-through prints the JSON to stdout, with stderr noise from the CLI suppressed.

The JSON has two top-level keys:

| Key | Shape |
| --- | --- |
| `changesets` | Array of `{ id, summary, releases: [{ name, type }], packageJson?, … }` — one entry per `.changeset/*.md`. |
| `releases` | Array of `{ name, type, oldVersion?, newVersion?, changesets: [<id>, …] }` — one entry per package that will be bumped, with cross-references to which changesets contribute. |

Present a human-readable summary:

1. Total count of pending changesets.
2. For each release: package name, bump type, the list of changeset ids contributing, and a one-line summary of each.
3. Any packages that appear in multiple changesets — call them out as candidates for `{{skill changeset}} --squash`.

Empty / missing cases: an empty `changesets` array means "No pending changesets," a `{"note":"no .changeset/ directory"}` payload means report that, and a non-zero exit with "CLI is not installed" means report that and suggest installing `@changesets/cli`. Concise output: one row per changeset and per release, file paths relative to the project root, count first, then rows, then squash hints.

## No recognized flag

With no leading `--create`, `--squash`, `--check`, `--preview` or `--list`, including a bare `{{skill changeset}}`, choose the mode from this table. Treat all of `$ARGUMENTS` as that mode's arguments. Print the flag menu only when the request fits no row and cannot be read as create.

| The user said something like | Mode |
| --- | --- |
| "preview the changelog", "what will the release notes look like" | `--preview` |
| "validate changesets", "are these valid", "any CSH violations" | `--check` |
| "what's pending", "list changesets", "what's queued for release" | `--list` |
| "squash, combine or merge changesets", "too many changesets" | `--squash` |
| "I need a changeset", "reconcile with the diff", "delete the stale changeset", "regenerate the dependency changesets", everything else | `--create`, the default |
| "add a versionFiles entry", "what does this config.json field do" | No mode: read [.changeset/config.json](references/config.md) and answer or edit from it |
| "which package owns this file", "what is this package's release surface" | No mode: call `{{tool mcp__plugin_silk_savvy-mcp__changeset_inspect}}` yourself, as [inspecting the config and the branch diff](references/inspect.md) says |

## Reference pages

The `changeset-manager` agent works from these. Read one yourself only for the condition in its row.

| Page | Read it when |
| --- | --- |
| [Inspecting the config and the branch diff](references/inspect.md) | You need the owner of a path, the resolved config, or a field of the `changeset_inspect` result |
| [Dependency changesets](references/dependencies.md) | The user asks what a dependency changeset is, or what `changeset_deps_regen` and `changeset_deps_detect` do |
| [Updating a changeset](references/update.md) | You edit one existing changeset by hand, without the agent |
| [Deleting a changeset](references/delete.md) | You remove a changeset by hand, without the agent |
| [Merging changesets](references/merge.md) | You combine two changesets by hand, without the agent |
| [.changeset/config.json](references/config.md) | You edit or explain `.changeset/config.json`: the changelog tuple, `versionFiles`, `additionalScopes`, or which fields are Silk's |

The format of a changeset file is in [changeset-style](pluginfinity://skill/changeset-style/SKILL.md).

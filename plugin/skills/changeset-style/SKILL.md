---
name: changeset-style
description: >-
  Use when writing, editing or reviewing a .changeset/*.md file: the
  frontmatter, the 13 valid section headings, rules CSH001 to CSH005, the
  dependency table and how much detail a release note needs.
paths:
  - ".changeset/*.md"
  - "**/.changeset/*.md"
---

# Changeset Style Guide

<!-- pluginfinity:only copilot -->
Pass `cwd`, the absolute path of the project root, to every savvy-mcp tool you call. On this host the server starts in the plugin directory. A call without `cwd` reads the wrong tree.
<!-- /pluginfinity:only -->

This is the authoritative style and format specification for `@savvy-web/changesets`. Changeset files are release documentation: they describe what users upgrading the package need to know, organized under category headings.

## YAML Frontmatter

Every changeset file begins with YAML frontmatter declaring which packages are affected and the bump level:

```yaml
---
"@savvy-web/package-name": patch | minor | major
---
```

One file names one package. `@changesets/cli` accepts several packages in one frontmatter, but this convention does not: when a change affects two packages, write two files, each with its own body. A package may have several files.

## Check what exists first

Before you create a changeset file:

- List the `.md` files in `.changeset/`, leaving out `README.md`, and read each one's frontmatter.
- If a file already covers the same package and bump type, do not write a second. Run `{{skill changeset}} --create`: its reconcile pass updates the existing file in place.
- Write a new file only when the package or bump type is not yet represented, or the change is distinct enough to read as its own entry.

When you list or review pending changesets, give the total, and name each package that appears in more than one file with its bump types. Those are candidates for `{{skill changeset}} --squash`.

## Bump Type Guidelines

| Bump | Use for |
| :--- | :--- |
| `patch` | Bug fixes, docs, internal refactoring, tests, CI/build changes |
| `minor` | New features, new exports, non-breaking additions |
| `major` | Removed exports, changed signatures, breaking behavior changes |

When in doubt between `patch` and `minor`, prefer `minor`. When in doubt between `minor` and `major`, prefer `major`.

## Valid Section Headings

All `##` headings in a changeset must exactly match one of these 13 categories, listed in render priority order:

| Priority | Heading | Commit Types | Use For |
| :--- | :--- | :--- | :--- |
| 1 | Breaking Changes | any `!` suffix | Backward-incompatible changes |
| 2 | Features | `feat` | New functionality |
| 3 | Bug Fixes | `fix` | Bug corrections |
| 4 | Performance | `perf` | Performance improvements |
| 5 | Documentation | `docs` | Documentation changes |
| 6 | Refactoring | `refactor` | Code restructuring |
| 7 | Tests | `test` | Test additions or modifications |
| 8 | Build System | `build` | Build configuration changes |
| 9 | CI | `ci` | Continuous integration changes |
| 10 | Dependencies | `deps` | Dependency updates |
| 11 | Maintenance | `chore`, `style` | General maintenance |
| 12 | Reverts | `revert` | Reverted changes |
| 13 | Other | unrecognized | Uncategorized changes |

Matching is **case-sensitive and exact**. Use `### Sub-heading` under a `## Category` to give a distinct feature or named change its own heading.

## Structural Rules

These rules are enforced by the kit lint rules in silk-effects (`src/changesets/rules/`), the pre-validation layer behind `savvy changeset check` and `changeset_validate`. Violating them will cause the changeset to fail CI.

Validate a file you wrote with the `{{tool mcp__plugin_silk_savvy-mcp__changeset_validate}}` tool. A subagent sees an MCP tool only when its `tools` list names it. If the tool is missing from yours, run `pnpm exec savvy changeset validate-file <file>` instead. `savvy changeset check` checks the whole `.changeset/` directory. Use the project's package manager: the prefix is `yarn exec` with yarn, `bunx` with bun and `npx --no --` with npm.

| Rule | Description |
| :--- | :--- |
| **CSH001** | No `#` (h1) headings anywhere in the body. No heading depth skips (e.g., jumping from `##` directly to `####`). |
| **CSH002** | All `##` headings must exactly match one of the 13 valid categories. |
| **CSH003** | No empty sections. Code fences must include a language identifier. No empty list items. |
| **CSH004** | No content before the first `##` heading (the YAML frontmatter is not "content"). |
| **CSH005** | A `## Dependencies` section **must** contain a Markdown table in the 5-column schema below, anywhere in the section — prose may accompany it, but a section with only prose or a bullet list is invalid. |

### CSH005 dependency table schema

```markdown
| Dependency | Type           | Action  | From   | To     |
| :--------- | :------------- | :------ | :----- | :----- |
| effect     | dependency     | updated | 3.18.0 | 3.19.1 |
```

- **Dependency** — package name (non-empty)
- **Type** — one of: `dependency`, `devDependency`, `peerDependency`, `optionalDependency`, `workspace`, `config`, `runtime`, `packageManager` (`runtime` = a language-runtime upgrade such as node; `packageManager` = the package manager's self-upgrade such as pnpm — both release-neutral, like `devDependency`)
- **Action** — one of: `added`, `updated`, `removed`
- **From** — previous version, or `—` (em dash) for additions
- **To** — new version, or `—` (em dash) for removals

A `## Dependencies` section written as prose or a bullet list — instead of
this table — is a CSH005 violation, not a stylistic alternative. Prose is
allowed alongside the table: a valid table anywhere in the section satisfies
the rule, with explanatory text before or after it. Both lint engines
(the kit rules and markdownlint) share one section-scanning decision, so this
is enforced uniformly across every path a changeset passes through:
`savvy changeset check`, the `changeset_validate` MCP tool, and the
pre-commit hook.

## Content Depth Tiers

Choose a tier based on the significance of the change.

| Tier | When | Content |
| :--- | :--- | :--- |
| **Simple** | Small fixes, internal tweaks | `## Category` + bullet points. No prose. |
| **Structured** | Multi-faceted changes | Multiple `## Category` sections; `### Sub-heading` for distinct sub-features. |
| **Rich** | Significant features, breaking changes | Narrative paragraphs, `### Named Sub-features`, code blocks with usage examples, migration guides. |

Breaking changes always use the Rich tier and must include migration guidance.

For `patch` bumps, keep it Simple — `## Category` with bullet points. For `minor` and `major` bumps that cover multiple distinct capabilities, use `### Named Feature` sub-headings under `## Category` sections so each distinct feature has its own scannable heading.

## Key Principle

Write for the person reading GitHub release notes, not the engineer who made the change. Focus on what someone upgrading the package needs to know. Omit internal implementation details that have no bearing on how the package is used.

**Good** (user-facing, actionable):

> Added `suppressWarnings` option to `ApiModelOptions` for granular API Extractor warning suppression. Rules match by `messageId`, text `pattern`, or both.

**Bad** (implementation detail, not useful for release notes):

> Refactored the warning system to use a new options pattern with a factory class and builder interface.

**Good** (concise patch note):

> - Fixed flaky timeout in integration test suite

**Bad** (over-explained internal change):

> Multi-paragraph description of a test infrastructure refactor that no consumer of the package will ever need to know about.

## Examples

### Simple Tier

```markdown
---
"@savvy-web/changelog": patch
---

## Bug Fixes

Corrects Markdown link syntax for PR references. Changes `[(#42)](url)` to `[#42](url)` so PR numbers display as clickable links without extra bracket characters.

* Corrects `formatPRAndUserAttribution()` to use proper Markdown link syntax
* Exports `formatPRAndUserAttribution` to make it testable and reusable
```

### Structured Tier

```markdown
---
"@savvy-web/cli": minor
---

## Features

* `savvy repos status --drift` reports each vendored repo whose checkout no longer matches its pin
* `savvy repos restore` repairs a drifted checkout
* `--json` on both commands for structured output

## Bug Fixes

* `savvy repos remove` no longer leaves an orphaned section in the local git config
* `savvy changeset check` reports a missing base branch with the branch name
```

### Rich Tier

```markdown
---
"@savvy-web/silk-effects": major
---

## Breaking Changes

### `Changesets.DepsRegen` writes stable file names

A regenerated dependency changeset is now named for its package, `<scope>-<name>-deps.md`, and a second run overwrites it in place.

**Migration:** code that globbed for the old random file names must read the stable one. Delete any leftover random-named dependency changeset by hand, or run the regeneration once: it removes them.

## Features

* A regeneration that changes nothing writes nothing, so it produces no file churn
* A file that predates the branch is never overwritten: the write goes to the first free `-deps-2.md` sibling
```

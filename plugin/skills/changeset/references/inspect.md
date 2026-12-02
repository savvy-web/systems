# Inspecting the config and the branch diff

This page is how to read the `changeset_inspect` MCP tool (the `savvy-mcp`
server). It has three modes:

- **`mode: "branch"`** — returns the merge-base SHA, the per-file diff
  classification, the deduped set of affected packages, and the list of
  unmapped paths that still need an owner. This is the primary call for
  create-mode classification.
- **`mode: "config"`** — returns the resolved config: changelog formatter,
  base branch, ignore list, and per-package release surfaces (with
  `additionalScopes`, `versionFiles`, and the materialized file lists).
  Available for debugging or for commands that don't need a diff (e.g., a
  release-surface lookup before the user has any diff to analyze).
- **`mode: "classify"`** — maps paths you name to their owning package,
  with no diff involved.

## Primary path: `mode: "branch"`

Call the `{{tool mcp__plugin_silk_savvy-mcp__changeset_inspect}}` tool with:

```json
{ "mode": "branch" }
```

Pass `base` to override auto-detection:

```json
{ "mode": "branch", "base": "develop" }
```

Output schema (`BranchAnalysis` shape in `structuredContent`):

| Field | Shape | Meaning |
| --- | --- | --- |
| `baseBranch` | string | The branch the diff was computed against. |
| `mergeBaseSha` | string | Merge-base SHA between `HEAD` and `baseBranch`. |
| `files[]` | array | One entry per changed file. |
| `files[].path` | string | Repo-relative path (new path on rename). |
| `files[].status` | string | `"added"` / `"modified"` / `"deleted"` / `"renamed"` / `"copied"` / `"typechange"` / `"unmerged"` / `"unknown"`. |
| `files[].package` | string \| null | Owning package, or `null` if outside every known release surface. |
| `files[].reason` | object \| string \| null | `"workspace"` / `{kind:"additionalScope", glob}` / `{kind:"versionFile", glob}` / `null`. |
| `packagesAffected[]` | string[] | Unique package names that own at least one changed file. |
| `unmappedFiles[]` | string[] | Files whose `package` is `null`. Each one needs an owner or a named exclusion: see step 4 of the `changeset-manager` procedure. |

### How the agent uses the output

1. **Skip the manual diff step.** `files[]` already carries status + classification.
2. **Skip the workspace lookup step.** `package` and `reason` are pre-resolved by `ConfigInspector`.
3. **For every entry in `files[]`** — apply the six exclusion categories (AI context, internal design docs, trivial doc-with-code, cross-package doc drift, behavior-neutral config, routine churn). Files that survive the exclusion filter and have a non-null `package` go into the reconcile step.
4. **For every entry in `unmappedFiles[]`** — resolve it as step 4 of the `changeset-manager` procedure says: ask the user when a user can be asked, otherwise classify it only on a conclusive exclusion match and escalate the rest. Do not invent a "not a release surface" exclusion.

## Secondary path: `mode: "config"`

When the agent needs the config independently of a diff — for example, to
render a release-surface list for a specific package, or to confirm that
the config validates after a manual edit — call the tool with:

```json
{ "mode": "config" }
```

## Tertiary path: `mode: "classify"`

When the agent needs to map one or more arbitrary repo paths to their owning
package — for example, a path the user references directly that does not appear
in the branch diff, or a file outside the diff that should be attributed before
asking the user — call the tool with:

```json
{ "mode": "classify", "paths": ["path/to/file.ts", "another/path.ts"] }
```

The tool applies the same workspace-lookup and `additionalScopes`/`versionFiles`
resolution as `mode: "branch"` but against the supplied path list rather than the
git diff. Returns a flat array of `{ path, package, reason }` entries in input
order — there is no separate `unmappedPaths[]` field. Entries whose `package` is
`null` are unmapped (outside every known release surface); use those to decide
whether step 4 applies. This mode is not a replacement for the
branch-diff pass.

Output schema (`InspectedConfig` shape in `structuredContent`):

| Field | Meaning |
| --- | --- |
| `configPath` | Absolute path of `.changeset/config.json`. |
| `projectDir` | Absolute project root. |
| `changelog` | The changelog formatter ID. |
| `baseBranch` | Base branch from the config. |
| `access` | npm access level (`"public"` / `"restricted"`). |
| `ignore[]` | Packages the changeset workflow ignores. |
| `packages[]` | Per-package release surfaces (see below). |
| `legacyVersionFilesUsed` | `true` when the deprecated 0.8.x shape is still in use; the MCP server emits a deprecation note alongside the result. |

`packages[]` entry:

| Field | Meaning |
| --- | --- |
| `name` | Package name (matches `package.json#name`). |
| `workspaceDir` | Absolute path to the package's workspace directory. |
| `version` | Current `package.json#version`. |
| `additionalScopes[]` | Globs declared in the config. |
| `additionalScopeFiles[]` | Materialized absolute file paths. |
| `versionFiles[]` | Per-entry: `{ glob, paths, matchedFiles }`. |

## Error handling

The tool surfaces errors as MCP tool errors (no exit codes, no stderr to
parse). Two error types may appear:

- **`ConfigurationError`** — overlap conflict, unknown package, dual-shape,
  or invalid config. The agent should report the error message to the user
  and stop — these are real configuration problems the user must fix.
- **`GitError`** — missing base branch or git command failure. The agent
  should report the error message and stop.

There is no "CLI not installed" branch — the MCP server ships the
implementation and is always available when the session is running.

## What this page does not cover

- You do not classify files. The MCP tool does that via `ConfigInspector.classify`; this page says how to read the result.
- You do not infer release surfaces. The trust boundary is the config file: `pnpm-workspace.yaml` defines workspace packages, `.changeset/config.json#packages[*].additionalScopes` defines linked surfaces, and anything outside both gets reported in `unmappedFiles` for step 4 to resolve.
- The tool does not modify the config. To change `.changeset/config.json`, edit the file; [.changeset/config.json](config.md) holds its fields.

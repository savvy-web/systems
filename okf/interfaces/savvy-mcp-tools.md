---
type: Interface
title: savvy-mcp tool surface
description: "The ten savvy-mcp tools an agent calls: purpose, inputs, what each returns, and whether it is read-only or mutating — the consumer-visible contract, independent of the silk-effects service behind each one."
status: draft
x-okfit-kind: mcp
resource: ../../packages/mcp/src/toolkit.ts
tags: [tooling]
sources:
  - id: mcp-tools
    resource: ../../packages/mcp/src/toolkit.ts
  - id: mcp-server
    resource: ../../packages/mcp/src/server.ts
  - id: issue-688
    resource: https://github.com/savvy-web/systems/issues/688
  - id: mcp-changeset-tools
    resource: ../../packages/mcp/src/tools
  - id: mcp-biome-check
    resource: ../../packages/mcp/src/tools/biome-check.ts
  - id: mcp-repos-tools
    resource: ../../packages/mcp/src/tools
  - id: mcp-guard
    resource: ../../packages/mcp/src/guard.ts
generated:
  by: okfit/claude-code
  at: 2026-12-02T19:08:42Z
x-okfit-integrity:
  generated:
    body: 4aad26c4939c6400
---

# savvy-mcp tool surface

## The shared shape

A successful call returns the typed result object in `structuredContent`,
and `content[0].text` carries that same object serialized as JSON — there is
no prose rendering. A tool's `structuredContent` shape is a silk-effects
result schema embedded unchanged (or a documented flat projection); that
schema is the contract to depend on, and the text channel never says more or
less than it.[^mcp-server] A failed call is an `isError` result whose
`content[0].text` carries the failure message with its remediation, and no
`structuredContent`.[^mcp-server]
Every tool serves an `outputSchema` in `tools/list`; for the four tools
whose result is a discriminated union it is the union's `anyOf` under a
`type: "object"` root.[^mcp-server]

Claude Code hands the model only `structuredContent` when a result carries
one, which is why the result is shaped for it. A client that instead displays
`content` to a human (Cursor, Copilot, MCP Apps hosts) shows the raw JSON;
that is an accepted trade-off, revisited if MCP adopts per-audience result
variants (SEP-3279).[^issue-688]

Every tool
carries all four MCP hints (`readOnlyHint`/`destructiveHint`/`idempotentHint`/
`openWorldHint`); seven of the ten are read-only and idempotent, three are
documented mutating exceptions.[^mcp-tools]

## `cwd` selects the workspace

Every tool takes an optional `cwd`: the absolute path of a directory in the
project's workspace, usually the project root. For the nine workspace tools
(every tool but `biome_check`) it selects the workspace the call runs
against: the server resolves that directory's workspace root per call and
runs the tool against a runtime built for that root, so one server can serve
several workspaces. Omitted, the server's own project directory is used.
Pass `cwd` whenever the server may not have been started in your project:
GitHub Copilot starts it in the plugin root. A workspace tool called without
`cwd` while the server's own directory is in no workspace fails with an
`isError` result saying the server found no workspace in its project
directory and that the caller must pass `cwd` set to the project root; call
it again with `cwd`. An explicit `cwd` that is in no workspace gets the
tool's own not-found error instead. `biome_check` needs no workspace: its
`cwd` is the directory to run from (the server's project directory, a
directory inside it, or a git worktree of the same repository). When the
server's own directory is in no workspace (the Copilot plugin root), pass
`biome_check` a `cwd` set to the project root: the run is contained to that
workspace's root. A server inside a workspace never widens its containment
root, so a `cwd` in another repository is still refused.
`SERVER_INSTRUCTIONS` and every tool's `cwd` description say all of
this.[^mcp-guard][^mcp-server]

## workspace_info — read-only

Wraps workspace analysis. Returns a **flat, non-recursive** projection:
`linked`/`fixed` collapse to arrays of workspace names, `targets` to
registry URL strings. A consumer should not expect the richer recursive
shape the underlying analyzer can produce internally — this is a
deliberate, permanent simplification, not an omission to work around.[^mcp-tools]

## turbo_inspect — read-only

Read-only Turborepo introspection; every path runs `turbo … --dry=json` and
never executes a task. Result is a **discriminated union keyed by `mode`**
(`cache` | `graph` | `affected`), each variant embedding the corresponding
Turbo result schema unchanged. `task` defaults to `build` for the `cache`
and `graph` modes. Its `outputSchema` is the union's `anyOf`
under a `type: "object"` root, so read the typed `structuredContent`
variant by its `mode`.[^mcp-tools]

## changeset_inspect — read-only

Discriminated union keyed by `mode`: `branch` (diff-against-base file
classification, with `packagesAffected` and unmapped paths to ask about),
`config` (the resolved `.changeset/config.json`), `classify` (arbitrary
paths → owning package). An unmapped path may carry a machine-readable
`unmappedHint`. Every call re-checks on-disk edits made since the last call
against the specific root inspected — a consumer should never need to call
this twice to see a change land.[^mcp-changeset-tools]

## changeset_validate — read-only

Validates `.changeset/*.md` (or a given `dir`) against the changeset format
rules: the front matter (CF001 a YAML block, CF002 package names, CF003
release types, CF004 every key a workspace package) and the CSH001–CSH005
body rules. A file with no front matter fails CF001. The tool passes the
workspace's package names from `WorkspaceDiscovery`, re-discovered on
every call (`refreshIn` before `listPackagesIn`, since the list is memoized
per root for the server's lifetime), so a package added or renamed
mid-session is checked against the current list. When discovery fails,
CF004 is skipped and every other rule still runs. Returns typed diagnostics
(`file`, `rule`, `line`, `column`, `message`) plus `ok` and `errorCount`.
The structured counterpart to `savvy changeset lint`, running the same
rule definitions as the `@savvy-web/silk/changesets/markdownlint`
rules.[^mcp-changeset-tools]

## changeset_preview — read-only

Runs the real changesets engine over pending `.changeset/` files against a
throwaway temp directory — **never mutates the repo** — and returns each
package's version bump plus the CHANGELOG block exactly as it would ship.
There is no corresponding "apply" tool; a release stays a CLI operation a
human runs (`savvy changeset version`), by design.[^mcp-changeset-tools]

## changeset_deps_detect — read-only

Read-only: computes the pure-dependency changeset plan for the current diff
(devDependencies included, `catalog:`/`workspace:` specifiers resolved) and
touches no file. Returns each affected package's resolved dependency-table
rows plus a `coexisting` list of untouched prose-only changesets referencing
an in-scope package.[^mcp-changeset-tools]

## changeset_deps_regen — mutating, destructive

Computes the same plan and, unless `dryRun` is set, executes it: deletes
only the single-package dependency-only changesets it plans to replace
(never a mixed changeset) and writes fresh ones from the current diff.
Each write lands at a stable, package-derived path —
`.changeset/<scope>-<name>-deps.md` (unscoped: `<name>-deps.md`) — when
that path is free: absent, or a pure-dependency changeset for the same
package authored on this branch, which a re-run overwrites in place so an
unchanged diff produces no file churn. A pending pure-dependency changeset
for the same package committed at the merge base under the stable name (an
earlier, merged-but-unreleased regen) is merged into instead: the file keeps
its From column, takes this branch's To, drops any row whose From equals
its To, and carries the largest of its own bump, the working copy's and
`patch` (#932). A path that is not free and not mergeable is skipped
to the first free deterministic sibling (`…-deps-2.md`, `-3.md`) and never
overwritten: a prose or mixed changeset, another package's file, a name
already claimed in the same plan, or a merge-base file whose table cannot
be parsed. Any legacy random-named pure-dependency changeset for that
package is deleted on the first regen that rewrites it. The merge-base
guard (#258) still holds: a merge-base changeset is never overwritten with
this branch's rows alone, since every pending row is composed into the
rewrite, and it is deleted only when the merge composes it to an empty
table. Each write entry in the plan carries an optional `merge`
key with the composed rows and bump. A bare call with `dryRun: true` only computes the plan and
writes nothing. Every write lands under `.changeset/*.md` and is
git-reversible.[^mcp-changeset-tools]

## biome_check — mutating, not destructive

A thin proxy over the Biome CLI, not a silk-effects service. Its handler
depends on `Git` (worktree containment, via `Git.treeIdentity` and
`TreeIdentity.relation`), `FileSystem` and `Path` (`@effected/kit`'s
`PathContainment.isWithin`, which resolves links before it compares, so a
symlink whose target escapes is refused), `ToolDiscovery` (Biome resolution,
global copy first) and `ChildProcessSpawner` (Biome runs through `@effected/commands`'
`Run.collect`, not a blocking `spawnSync`). `--write` passes are serialized
per server through one `@effected/kit` `Exclusive` lane; read-only checks
stay concurrent. `write`/`unsafe` apply fixes; both default
off, so a bare call only reads and reports. Fix-then-validate: when either
flag is set it runs a fix pass, then always runs a read pass reporting what
remains. Severities in the result are Biome's own project-configured
severities (`error`/`warning`/`info`) — a consumer should trust them as-is
rather than re-deriving; `strict` is the only parameter that promotes a
warning to an error, and a promoted diagnostic keeps its
`originalSeverity` alongside the promotion. Writes are confined to source
files under the resolved containment root (the server's own root, or a
sibling worktree of the same repository when `cwd` names one) — never
outside it, and never `.repos/**`.[^mcp-biome-check]

## repos_inspect — read-only

Discriminated union keyed by `mode`: `status` (per-repo presence, dirtiness,
commit triple), `config` (the validated `.repos/config.json` manifest),
`drift` (five-authority reconciliation, returning every disagreement as a
typed entry), `gitmodules` (decoded `.gitmodules` sections). `gitmodules` is
the one mode that never fails on bad input — an unparsable or absent file
returns empty entries plus an optional `parseError`, since "the file is
broken" is itself the answer an agent inspecting it needs.[^mcp-repos-tools]

## repos_manage — mutating, destructive

One `action`-discriminated tool over the whole vendored-repo lifecycle:
`sync`, `pin`, `add`, `note`, `remove`, `rename`, `restore`, `deregister`.
The input schema is a strict `oneOf` keyed by `action`, one member per
action carrying exactly that action's fields with `additionalProperties:
false`. A missing field, or a key the chosen action does not take, is
rejected as invalid parameters naming it before anything runs — an
`isError` result on `2025-11-25` and `2026-07-28`, a JSON-RPC `-32602`
error on `2025-06-18`. Unlike the other nine tools, it does not tolerate
extra arguments.[^mcp-repos-tools]
`restore` is explicitly destructive to uncommitted worktree edits — its
description says so outright. `pin`, `remove`, and `rename` leave staged,
uncommitted changes for the caller to review and commit; `deregister`
touches only local git config and stages nothing. This is the only path
that leaves a vendored tree correctly locked afterward — a consumer should
never mutate `.repos/**` by any other route.[^mcp-repos-tools]

## What a consumer must not assume

- Do not expect a readable transcript in `content[0].text`; it is the
  `structuredContent` object as JSON, so read `structuredContent` for fields.
- Do not infer read-only behavior from a tool's name alone — check the
  hints (`readOnlyHint`/`destructiveHint`) or this document.
- Do not expect a union result's `outputSchema` (`turbo_inspect`,
  `changeset_inspect`, `repos_inspect`, `repos_manage`) to name one shape:
  it is an `anyOf` under a `type: "object"` root, so branch on the
  discriminator in `structuredContent`.
- Do not send `repos_manage` a field its `action` does not take; it is
  rejected, not ignored.
- Do not treat `biome_check`'s bare call (no `write`/`unsafe`) as anything
  other than read-only, and do not expect it to reach outside its
  containment root even when asked.
- Do not expect `changeset_deps_regen` to touch a mixed changeset, or
  `repos_manage restore` to leave uncommitted work intact.

## Related

- [`modules/mcp.md`](../modules/mcp.md) — the server this tool surface is
  part of.
- [`conventions/mcp-tool-authoring.md`](../conventions/mcp-tool-authoring.md)
  — how a tool is shaped and tested, for anyone adding one.
- [`conventions/biome-invocation.md`](../conventions/biome-invocation.md) —
  why `biome_check` is a sanctioned channel and direct Biome is denied.
- [`conventions/vendored-repos-handling.md`](../conventions/vendored-repos-handling.md)
  — why `repos_manage`/`savvy repos` are the only sanctioned mutation path
  for `.repos/**`.

[^mcp-tools]: `../../packages/mcp/src/toolkit.ts`
[^mcp-server]: `../../packages/mcp/src/server.ts`
[^issue-688]: <https://github.com/savvy-web/systems/issues/688>
[^mcp-changeset-tools]: `../../packages/mcp/src/tools` (the five `changeset_*` tool modules)
[^mcp-biome-check]: `../../packages/mcp/src/tools/biome-check.ts`
[^mcp-repos-tools]: `../../packages/mcp/src/tools` (`repos-inspect.ts` and `repos-manage.ts`)
[^mcp-guard]: `../../packages/mcp/src/guard.ts`

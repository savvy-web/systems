---
"@savvy-web/silk-effects": minor
---

## Features

### `RegenMerge` for merged dependency changesets

`Changesets.DepsRegen` plan write entries now carry an optional `merge` field describing a merge into a pending dependency changeset. The new `RegenMerge` class and `RegenMergeSchema` are exported from the changesets namespace.

## Bug Fixes

* `changeset deps regen` no longer writes a `-deps-2.md` duplicate beside a pending dependency changeset on main. It merges into the pending file instead, keeping its From (the last release's version) and taking the branch's To. Rows that net to no change drop out, and a merge that empties the file deletes it.
* Repos drift detection and `deregister` are scoped to submodules under `.repos/`. A submodule elsewhere, such as an okfit mounted bundle, is no longer reported as `orphanGitmodulesEntry`, and no repos action touches its `.gitmodules` section.

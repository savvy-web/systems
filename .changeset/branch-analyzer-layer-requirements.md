---
"@savvy-web/silk-effects": minor
---

## Breaking Changes

### BranchAnalyzer.layer Requires FileSystem and Path

- `Changesets.BranchAnalyzer.layer` now requires `FileSystem` and `Path` as well as `ConfigInspector` and `ChildProcessSpawner`. Its type is `Layer<BranchAnalyzer, never, ConfigInspector | ChildProcessSpawner | FileSystem | Path>`. The `@effected/git` 0.37 `Git.layer` it composes resolves both services when it is built.
- A program that provides `NodeServices.layer` under it already supplies all three and needs no change. One that provided only a `ChildProcessSpawner` layer no longer type-checks: provide `NodeServices.layer`, or add `FileSystem` and `Path` layers next to the spawner.

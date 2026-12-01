# The drift report and nested submodules

- **The drift report (`mode:"drift"` / `--drift`)** reconciles five authorities: the manifest, `.gitmodules`, the worktree, `git submodule status`, and the superproject's local git config. It is read-only: it reports and never changes anything. `status --drift` runs the plain status report first and the drift check after, and either finding makes the exit code 1.

Each finding names a `kind`:

| `kind` | Meaning |
| --- | --- |
| `urlMismatch`, `pathMismatch` | A value disagrees between two authorities. `manifestValue` and `observedValue` carry both sides |
| `unregisteredManifestEntry` | A manifest entry with no `.gitmodules` section |
| `orphanGitmodulesEntry` | A `.gitmodules` section with no manifest entry |
| `missingWorktree` | No checkout present |
| `checkoutDiverged` | The checked-out commit does not match the pinned gitlink |
| `missingShallow` | The `submodule.<path>.shallow` config is absent |
| `gitmodulesUnparsable` | Not about one repo: the file itself failed to parse |
| `localRegistrationDivergence` | This checkout is registered under a pre-canonicalization name. See below |
| `nestedSubmoduleDivergence` | A vendored repo's own submodule is materialized and off its recorded commit. See below |

## `localRegistrationDivergence` has two forms

The finding's `detail` says which form it is.

- **Keyed on the module gitdir's path.** Re-vendor the entry: `remove`, then `add`, and pass back the orientation the remove reported. `git submodule sync` and `init` cannot clear it, because git never renames a directory under `.git/modules`.
- **Keyed on an orphaned config section with no manifest entry.** Run `savvy repos deregister <name>`, or the `repos_manage` `deregister` action. The action refuses a section that still backs a live manifest entry or is still declared in `.gitmodules`. It stages nothing: local config is unversioned.

Two cautions before either remedy:

- A `localRegistrationDivergence` paired with an `orphanGitmodulesEntry` for the same path is an add or remove in progress, not a stale registration. Finish or revert the add or remove.
- One seen right after a branch switch belongs to the checkout, not the branch. Local git config is shared across branches, so switch back first. Do not deregister or re-vendor.

## Nested submodules and the monitor

- **A vendored repo's own submodules are a blind spot the manifest cannot
  close by itself.** `sparse` governs only the parent's *tracked* files; an
  initialized submodule's worktree belongs to its own repository, so sparse
  can never evict it no matter what the manifest lists. Once anything runs a
  recursive init, the nested tree sits outside every other authority — which
  is how a repo pinned at one version can present source from another, the
  exact failure vendoring exists to prevent, while the parent stays
  permanently dirty (`M <nested>`). `drift` now reports this as
  `nestedSubmoduleDivergence`; `sync` and `restore` repair it by
  **deinitializing** the nested gitlinks (the target state is no nested
  checkout at all, not a nested checkout at the recorded commit). If
  `restore` runs and the tree is *still* dirty afterwards, it says so in
  `stillDirty` and the CLI exits 1 — treat that as an incomplete restore, not
  a success.

<!-- pluginfinity:only claude -->
- **The `gitmodules-drift` monitor** watches
  `.gitmodules` and `.repos/config.json` for changes and runs `savvy repos
  status --drift --json` on a debounce, printing one line per drift found.
  Filesystem + subprocess only, never mutates anything, and fails open
  (silent) whenever the `savvy` CLI isn't available in the project.
<!-- /pluginfinity:only -->

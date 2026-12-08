---
"@savvy-web/silk-effects": patch
---

## Refactoring

* `ReposDrift`, `ReposManager.deregister` and the changesets release-surface fallback read a file that may be missing through `@effected/files`' `AtomicFile.readFileStringOption` instead of matching `NotFound` by hand. Only a missing file still counts as absent; any other read failure fails as before

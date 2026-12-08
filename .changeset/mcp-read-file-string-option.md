---
"@savvy-web/mcp": patch
---

## Refactoring

* `repos_inspect` in `gitmodules` mode reads `.gitmodules` through `@effected/files`' `AtomicFile.readFileStringOption`. A missing file still reports no entries, and any other read failure is still a typed failure

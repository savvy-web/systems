---
"@savvy-web/silk-effects": patch
---

## Bug Fixes

* `Changesets.changelogInfoFromEnv` provides the HTTP client the updated `@effected/github` client layer now requires, so changelog attribution keeps working with no change for hosts
* The `.repos/config.json` lock is taken through `@effected/files`' `AtomicFile.withLock`: a run no longer removes a lock that another process has taken over, and taking over a stale lock (older than 60 seconds) lets exactly one caller win. The 2-second wait and the error message that names the lock file are unchanged
* Checking whether a vendored repo already has its pinned commit now uses `Git.objectInfo`, which reports a missing commit as an answer rather than parsing a git failure

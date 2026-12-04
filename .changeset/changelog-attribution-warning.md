---
"@savvy-web/changelog": patch
---

## Bug Fixes

* Without `GITHUB_TOKEN`, the changelog now warns once that attribution is off and says why, instead of once per commit
* Reads the token and GitHub server through silk-effects' shared `Changesets.changelogInfoFromEnv`, so every host resolves them the same way

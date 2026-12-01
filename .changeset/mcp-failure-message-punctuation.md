---
"@savvy-web/mcp": patch
---

## Bug Fixes

- Tool failure text now ends each part with a full stop before the next one begins. An `isError` result that read `git failed Retry.` now reads `git failed. Retry.`, so the engine's message, its detail and the remediation hint no longer run together. Refusals from `biome_check` and `repos_manage` read as before.

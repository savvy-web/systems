---
"@savvy-web/mcp": patch
---

## Bug Fixes

* `biome_check` no longer promises Biome's stderr when Biome could not start, was killed or overflowed its output cap; only a failing exit status carries it

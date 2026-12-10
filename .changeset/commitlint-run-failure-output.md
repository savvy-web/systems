---
"@savvy-web/cli": patch
---

## Bug Fixes

* `savvy commit lint` again shows commitlint's own output when the commitlint process fails to run, is killed or overflows its output cap; the updated command runner no longer puts that output in the error message

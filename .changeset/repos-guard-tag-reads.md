---
"@savvy-web/ai-plugins": patch
---

## Bug Fixes

- The `.repos/**` Bash guard now allows read-only `git tag` queries (bare `git tag`, `--list`, `--points-at`, `--contains`, `--merged`, `--verify` and their negations) and `for-each-ref`/`name-rev` against a vendored tree, while still denying tag creation, deletion and force-moves.

## Documentation

- The `turbo` skill's Silk conventions now name only the `docs` and `lint` catalogs and send the build toolchain to `catalog:effected:build`, instead of the removed `catalog:build` and `catalog:test`.
- The `repos` skill now says notes are working guidance, not a per-upgrade history log: every pin marks earlier-ref notes stale and the 10-note cap rotates such records out, so per-advance history belongs in a file the repository owns.

---
"@savvy-web/ai-plugins": patch
---

## Bug Fixes

- The `.repos/**` Bash guard now allows read-only `git tag` queries (bare `git tag`, `--list`, `--points-at`, `--contains`, `--merged`, `--verify` and their negations) and `for-each-ref`/`name-rev` against a vendored tree, while still denying tag creation, deletion and force-moves.

## Documentation

- The `repos` skill now says notes are working guidance, not a per-upgrade history log: every pin marks earlier-ref notes stale and the 10-note cap rotates such records out, so per-advance history belongs in a file the repository owns.

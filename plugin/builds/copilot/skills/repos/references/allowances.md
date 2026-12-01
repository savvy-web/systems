# What the guards allow

Agents keep reading these as denials. Each one is allowed.

- Staging the manifest — `git add .repos/config.json`, `git restore
  --staged .repos/config.json` — is sanctioned. The Bash guard's git leg
  clears it whenever every `.repos/`-mentioning token in the invocation
  resolves to exactly `.repos/config.json`; a mixed pathspec that also
  names a vendored path in the same call still denies.
- Reading a submodule's git config is sanctioned — `git config --get`,
  `--get-regexp`, `--get-all`, `--list`. A submodule's config key embeds its
  own path by construction (`submodule..repos/<name>.url`), so these reads
  look like vendored paths without being them: the key addresses the
  superproject's `.git/config`, which lives nowhere near a vendored tree.
  `git submodule status`/`summary` and `git remote -v`/`show`/`get-url` are
  reads too. `git remote set-url`/`add`, `git submodule update`/`deinit`,
  and every non-removal `git config` write still deny.
- **Dropping a stale submodule registration** is sanctioned —
  `git config --remove-section submodule.<name>`, `--unset`, `--unset-all`.
  The PREFERRED route is `savvy repos deregister <name>` (or the
  `repos_manage` `deregister` action), which performs the removal typed and
  refuses a section still backing a live manifest entry — canonically named
  or gitdir-diverged — a section `.gitmodules` still declares (a
  mid-add/remove transition), and any section outside `.repos/`; the raw
  Bash allowance remains as a fallback. Narrow on purpose: removal verbs only, local config
  only (an `-f .gitmodules` write denies — that file is tracked host
  content), and every `.repos/`-mentioning token must be a `submodule.<name>`
  key rather than a path.
- A `sed -i` whose **expression** mentions `.repos/` is fine when its file
  operands are outside it — `sed -i 's|.repos/old|.repos/new|' src/x.ts`
  passes. A `.repos/` **file operand** still denies, expression or not.
- Reading or copying content **out of** `.repos/` is sanctioned —
  `cat .repos/effect/src/x.ts`, `cp .repos/effect/src/x.ts
  /tmp/scratch.ts`. Only writes **into** a vendored tree are what the guard
  and the lockdown exist to stop: a redirect target, `cp`/`mv`'s
  destination operand, `tee`'s argument, or any `.repos/` token touched by
  `sed -i`, `rm`, `patch`, or `dd of=`.

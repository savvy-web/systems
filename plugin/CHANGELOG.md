# @savvy-web/ai-plugins

## 4.8.4

### Bug Fixes

- The plugin's MCP launcher pins `@savvy-web/mcp` 3.7.7, the current release, in place of the stale 3.7.6 stamp [#974][#974]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#974]: https://github.com/savvy-web/systems/pull/974

## 4.8.3

### Bug Fixes

- The plugin's MCP launcher pins `@savvy-web/mcp` 3.7.5, the current release, in place of the stale 3.7.2 stamp [#963][#963]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#963]: https://github.com/savvy-web/systems/pull/963

## 4.8.2

### Bug Fixes

- The plugin's MCP launcher pins `@savvy-web/mcp` 3.7.2, the current release, in place of the stale 3.7.1 stamp [#951][#951]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#951]: https://github.com/savvy-web/systems/pull/951

## 4.8.1

### Bug Fixes

- The MCP launcher now starts `@savvy-web/mcp` 3.7.1, the current release, instead of 3.7.0

## 4.8.0

### Features

- A new PostToolUse note fires when a `gh pr create` or `gh pr edit` body lacks the silk-release managed region.
- A pull request opened or edited through a GitHub or GitKraken MCP tool now gets the same PR-body message check as one opened with `gh`.
- On GitHub Copilot the savvy-mcp fallback is pinned to the release this plugin was built against, and skills and agents tell the model to pass `cwd`.

### Bug Fixes

- The plugin no longer auto-approves Bash commands, GitHub or GitKraken MCP calls. The old matcher approved compound commands such as `ls && rm -rf ~/x`, force pushes and PR writes without a permission prompt. Your own permission rules now decide every call.

- Path guards normalize paths, so `..` and `./` segments no longer slip past the `.repos/` write guard or the cache auto-allow.

- The direct-Biome deny catches runner flags, `xargs`, `bash -c` and `node` routes.

- Commit and PR checks match a `git commit` or `gh pr` anywhere in a chained command, after `cd` or a `VAR=` prefix.

- The dogfood push guard sees flow-style overrides and `file:` or `link:` specs in manifests.

- Every fail-closed guard reads GitHub Copilot's native hook payload.

- The vendored-repos sync runs once at session start, not on resume or compact, and a timeout kills its whole process tree.

- Session markers live in the plugin data directory, not in `~/.claude/session-env`.

- The Biome language server prefers the project's own Biome.

- The changeset-manager and turborepo agents can run only the commands their instructions allow.

- The Copilot build no longer registers hooks whose output Copilot ignores.

- Session-start context is one block instead of three, and shorter. A slow `savvy` CLI at session start is killed after five seconds instead of costing that block.

### Documentation

- `commit-create` documents that the pre-commit hook stamps staged okf concepts.
- The changeset skills name the CLI fallback for when `changeset_validate` is not in a subagent's tools.
- `pr-body` is stated as the only PR-body standard.
- The `changeset-config` skill is merged into the `changeset` skill. Questions about `.changeset/config.json` now load `changeset`.

## 4.7.0

### Features

#### Subagent Pruning and Delegation Guidance at Session Start

- The session-start orientation now tells the main agent to shut down a subagent as soon as it reports unless it will be retasked, and to check for finished subagents before ending a turn. In iTerm2 with `it2` it also tells the agent to close each finished or failed subagent's pane itself.
- It also reminds the agent to give each subagent the model and effort its task needs.

#### Fewer Hook Processes per Tool Call

- Hook entries carry `if` prefilters on Claude Code. A plain `Bash` call starts 5 hook processes (was 7), an `Edit` 2 (was 4) and a `Read` 1 (was 2). The fail-closed guards stay unfiltered, and Copilot is unchanged.
- The post-commit check for an unsigned commit or a missing `Closes` trailer now runs for commits made through the `commit-create` skill's `commit.sh`. It prints nothing for a clean commit.

#### Smaller Skill Listing

- The skill listing is 1,701 characters on Claude Code (was 9,009) and 1,725 on Copilot (was 7,172), with 9 and 8 model-invocable skills (were 15 and 14).
- The internal `config`, `dependencies`, `update`, `merge` and `delete` skills are now reference pages of the `changeset` skill, and `status` is part of `changeset-style`. None was a slash command. On Copilot the `changeset-manager` agent can now read them, where it could not load them as skills.
- The `dogfood`, `repos` and `commit-create` skills are routers over reference pages.

#### Session Start Is Scoped to Silk Projects

- The orientation and startup hooks print nothing in a project that does not use `@savvy-web/silk`, and the startup hook's text in a Silk project is shorter.

### Bug Fixes

#### Git and GitHub MCP Guards Cover Plugin-Installed Servers

- The commit, vendored-repos and dogfood guards now match a GitKraken or GitHub MCP server installed as a plugin, whose tools are named `mcp__plugin_<plugin>_<server>__<tool>`. Before, a push from a linked dogfood tree or a write under `.repos/` through such a server ran unguarded.
- The Biome reminder no longer contradicts the Biome deny guard. It speaks only for a package script that runs Biome, and says the script works.
- The `dogfood` skill's two script commands resolve on both hosts.

### Documentation

- The `turbo` skill states the current catalogs: `catalog:lint` and `catalog:silk` from Silk, `catalog:effected` for Effect and the build toolchain, and `catalog:vitest` for Vitest and Vite, each with a `:peers` companion.
- No skill description claims to auto-load, and `commit-create` and `pr-body` are described as skills to load, not slash commands.

### Maintenance

- Both builds are regenerated with `pluginfinity` 0.6.0. A new test suite parses every built hook script under macOS's stock bash 3.2.

## 4.6.1

### Bug Fixes

- The `.repos/**` Bash guard now allows read-only `git tag` queries (bare `git tag`, `--list`, `--points-at`, `--contains`, `--merged`, `--verify` and their negations) and `for-each-ref`/`name-rev` against a vendored tree, while still denying tag creation, deletion and force-moves.

### Documentation

- The `turbo` skill's Silk conventions now name only the `docs` and `lint` catalogs and send the build toolchain to `catalog:effected:build`, instead of the removed `catalog:build` and `catalog:test`.
- The `repos` skill now says notes are working guidance, not a per-upgrade history log: every pin marks earlier-ref notes stale and the 10-note cap rotates such records out, so per-advance history belongs in a file the repository owns.

## 4.6.0

### Features

#### Guard the real environment files

- A new fail-closed `env-file-guard` hook stops agents reading or writing `.envrc`, `.env`, `.env.*` and `.dev.vars`, which can hold secrets. It covers Read, Write, Edit, MultiEdit, NotebookEdit and Grep, and Bash readers, redirects and `tee`. It also covers `direnv exec <dir> env`, `printenv`, `export` and `set`, and `direnv export` and `direnv dump`. The `.example` files read and write normally, and `direnv exec . <cmd>` still runs, so an agent can use a variable without seeing it. The deny points the agent at `.envrc.example` and at 1Password `op://` references.

### Bug Fixes

- The dogfood doorbell now sends once with `it2 session send-text --skip-confirm` instead of retrying into duplicate notices. The journal append script and the journal readers tolerate torn tails per the `@effected/jsonl` envelope model: an append first closes an unterminated fragment so the new snapshot lands on its own line, every reader treats only an envelope frame (string `at` and `event`) as a valid snapshot, and the `dogfood-mail` monitor reads each journal incrementally from a byte cursor, holding back an unterminated tail and re-reading a truncated or replaced journal from zero.

* The `repos-bash-guard` hook now judges `sed -i`, `rm`, `patch` and `dd of=` inside their own clause. A `grep -i` or a `grep` for the word `rm` or `patch` in one clause no longer turns a read of a vendored file in another clause into a denied write. The sed `-i` check also catches `-i.bak` and `--in-place=.bak`, which it missed before. Deletes whose operands come from elsewhere are still denied: `find .repos/x -exec rm` and `-delete`, `... | xargs rm`, an `rm` in a `for` or `while` loop over `.repos/` paths, and an `rm` behind a wrapper flag such as `sudo -u root` or `nice -n 5`. Closes #594 and #853.
* The hook now resolves each `.repos/` path against the call's directory and denies a write only when the path lands under the project's own `.repos/`. A `.repos/` directory in a scratch tree or another checkout is no longer guarded. The `.repos/config.json` manifest stays writable when spelled `./.repos/config.json` or by absolute path. A path built from `$VAR` or a command substitution still denies, and so does a relative path in a command that runs `cd`, `pushd` or `popd`, because the guard cannot tell which directory that path is relative to. Closes #757.

### Documentation

- The dogfood skill now explains that a `file:` override cannot install while pnpm's `pnprServer` is set, because the pnpr server reports the local target as missing. It shows how to turn pnpr off for a linked install, either in the global config or with an isolated `XDG_CONFIG_HOME`, and lists the spellings that do not work on pnpm 12.x. Closes #808

* The `repos` skill now explains that a `localRegistrationDivergence` paired with an `orphanGitmodulesEntry` for the same path is a mid-add/remove transition, and that one seen right after a branch switch belongs to the checkout, so switching back comes before either remedy.

- The `repos` skill now says that `sync` advances a clean checkout onto a moved gitlink (`advanced`), reports a dirty one as `skippedDirty`, and works from a linked git worktree.

## 4.5.0

### Breaking Changes

#### Build tooling moves to the effected plugin

- The silk plugin now covers workflow only: changesets, commits, pull requests, Turborepo, vendored repos and dogfooding. Packages build with `effected package build`, and the effected agent plugin owns the build tooling that silk used to ship.

- Removed the `/silk:build` and `/silk:tsdoc` skills and the `tsdoctor` agent. Build and TSDoc guidance now belongs to the effected plugin, which has been asked to ship it; until it does, no plugin carries these.

- Removed the `tsdoc-diagnostics` monitor, which watched `dist/<target>/issues.json`. Claude Code keeps the `dogfood-mail` and `gitmodules-drift` monitors.

- The session-start orientation no longer lists the removed skills, agent or monitor.

- The `turborepo` agent and `/silk:turbo` skill now describe the current workspace: nothing builds on install, and one `build` task writes `dist/prod`. [#871][#871]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#871]: https://github.com/savvy-web/systems/pull/871

## 4.4.3

### Maintenance

- Rebuilt the Claude Code and Copilot plugin builds against pluginfinity 0.3.8. [#825][#825]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#825]: https://github.com/savvy-web/systems/pull/825

## 4.4.2

### Maintenance

- Rebuilt the Claude Code and Copilot plugin builds against the pluginfinity 0.3.1 hook library. The committed builds still recorded 0.3.0 after the pluginfinity update. [#789][#789]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#789]: https://github.com/savvy-web/systems/pull/789

## 4.4.1

### Bug Fixes

- `commit.sh`, `validate-message.sh` and the changeset `list.sh` no longer let an inherited `SILK_PROJECT_DIR` override the working tree you are standing in. Inside a git worktree, a `SILK_PROJECT_DIR` naming another worktree of the same repository is ignored with a notice, and one naming a different repository is refused with both paths named. Previously a subagent started in a worktree by a coordinating session committed into that session's main checkout. `SILK_PROJECT_DIR` now only applies when the working directory is outside any git repository; to target another repository, `cd` into it. [#763][#763]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#763]: https://github.com/savvy-web/systems/pull/763

## 4.4.0

### Features

- The silk agent plugin is now built from a single pluginfinity source into both a Claude Code plugin and a new GitHub Copilot plugin, with a Copilot plugin marketplace published under `.github/plugin/`.
- Session environment is declared by the plugin and can be set per project in `.env` or `.env.local`. `SILK_PACKAGE_MANAGER` and `SILK_SKIP_CHANGESET_NUDGE` are supported.
- Hook debug logging now lives in one place: `$XDG_STATE_HOME/pluginfinity/silk/error.log` and `debug.log`. Set `PLUGINFINITY_DEBUG=1` to enable debug output. This replaces the `SILK_HOOK_*_LOG` overrides.

### Bug Fixes

- Guard hooks now fail closed: if a guard hook itself crashes, the tool call is denied rather than allowed through. Advisory hooks still fail open.
- The `savvy-mcp` launcher fallback no longer fails with `EBADDEVENGINES` in projects that set pnpm `devEngines`.
- Skill scripts are no longer pinned to the tree where the session started, so they follow the active worktree.
- Startup-only orientation now runs on fresh Copilot sessions.
- Project directory resolution is now correct inside git worktrees. [#756][#756]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#756]: https://github.com/savvy-web/systems/pull/756

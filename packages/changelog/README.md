# @savvy-web/changelog

[![npm](https://img.shields.io/npm/v/@savvy-web%2Fchangelog?label=npm&color=cb3837)](https://www.npmjs.com/package/@savvy-web/changelog)
[![License: MIT](https://img.shields.io/badge/License-MIT-4caf50.svg)](https://opensource.org/licenses/MIT)

The [changesets](https://github.com/changesets/changesets) changelog generator for the [Silk Suite](https://github.com/savvy-web/systems) — the standalone, installable host for `@savvy-web/silk-effects`' changelog formatter, with PR and author attribution from `GITHUB_TOKEN`. Ships as dual ESM/CJS so the vanilla changesets CLI can `require()` it directly.

## Install

```bash
npm install --save-dev @savvy-web/changelog
# or
pnpm add -D @savvy-web/changelog
```

Projects that install [`@savvy-web/silk`](https://www.npmjs.com/package/@savvy-web/silk) already get it: silk ships it as a peer companion pinned to the matching suite version.

## Quick start

Reference it as the `changelog` entry in `.changeset/config.json`:

```json
{
  "changelog": ["@savvy-web/changelog", { "repo": "owner/repo" }]
}
```

`savvy init` from [`@savvy-web/cli`](https://www.npmjs.com/package/@savvy-web/cli) writes this entry automatically, filling in the detected repo slug.

## Options

The second tuple element configures the generator. `repo` (required) is the `owner/repo` slug used to render pull-request links. `thanks` (optional, default `true`) controls contributor attribution — set it to `false` to strip the `Thanks @user!` credits and the per-version `### Thanks` section; pull-request references stay either way:

```json
{
  "changelog": ["@savvy-web/changelog", { "repo": "owner/repo", "thanks": false }]
}
```

## License

[MIT](LICENSE)

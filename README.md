# Savvy Web Systems plugin marketplace

This repository is the agent plugin marketplace for the [Silk Suite](https://github.com/savvy-web/silk). It holds two manifests and the workflow that keeps them pinned. The plugin itself, and every Silk package, now live in [savvy-web/silk](https://github.com/savvy-web/silk).

## Install the plugin

Claude Code:

```bash
claude plugin marketplace add savvy-web/systems
claude plugin install silk@savvy-web-systems
```

GitHub Copilot reads the same marketplace from `.github/plugin/marketplace.json`.

## What is here

| File | What it does |
| --- | --- |
| `.claude-plugin/marketplace.json` | The Claude Code marketplace. Its `silk` entry is a `git-subdir` source at `plugin/builds/claude` in savvy-web/silk. |
| `.github/plugin/marketplace.json` | The GitHub Copilot marketplace. Its `silk` entry is a `github` source at `plugin/builds/copilot` in savvy-web/silk. |
| `.github/workflows/repin-plugins.yml` | Moves each entry's `sha` to a new release commit. A Silk release sends it a `plugin-release` dispatch; it can also be run by hand. |

## Making a change

Open a pull request against `main`. CodeQL, which scans the workflow, is the only check that has to pass.

Do not edit a `sha` by hand. `repin-plugins.yml` sets both entries when Silk releases and commits straight to `main`.

## Where everything else went

The packages this repository used to publish moved to savvy-web/silk, which releases them together at one version:

| Was here | Now |
| --- | --- |
| `@savvy-web/silk`, `@savvy-web/cli`, `@savvy-web/mcp`, `@savvy-web/pnpm-plugin-silk` | Same names, in savvy-web/silk |
| `@savvy-web/silk-effects` | `@savvy-web/silk-engine` |
| `@savvy-web/templates` | `@savvy-web/silk-core` |
| `@savvy-web/changelog` | The `./changelog` export of `@savvy-web/silk` |
| The `silk` agent plugin (`plugin/`) | `plugin/` in savvy-web/silk |

Their history up to the move stays in this repository's git history.

## License

[MIT](./LICENSE)

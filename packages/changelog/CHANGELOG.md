# @savvy-web/changelog

## 1.0.52

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.17.2 | 0.18.0 |
| @effected/commands | dependency | updated | 0.26.0 | 0.27.0 |
| @effected/git | dependency | updated | 0.45.0 | 0.46.0 |
| @effected/markdown | dependency | updated | 0.38.0 | 0.39.0 |
| @effected/markdown-lint | dependency | updated | 0.5.1 | 0.5.2 |
| @effected/npm | dependency | updated | 0.38.1 | 0.39.0 |
| @effected/workspaces | dependency | updated | 0.52.2 | 0.52.3 |
| @savvy-web/silk-effects | dependency | updated | 15.0.4 | 15.0.5 |

[#974][#974]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#974]: https://github.com/savvy-web/systems/pull/974

## 1.0.51

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.17.0 | 0.17.2 |
| @effected/git | dependency | updated | 0.44.0 | 0.45.0 |
| @effected/npm | dependency | updated | 0.38.0 | 0.38.1 |
| @effected/workspaces | dependency | updated | 0.52.0 | 0.52.2 |
| @savvy-web/silk-effects | dependency | updated | 15.0.3 | 15.0.4 |

[#968][#968]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#968]: https://github.com/savvy-web/systems/pull/968

## 1.0.50

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.16.0 | 0.17.0 |
| @effected/git | dependency | updated | 0.43.0 | 0.44.0 |
| @effected/npm | dependency | updated | 0.37.2 | 0.38.0 |
| @effected/templates | dependency | updated | 0.23.2 | 0.24.0 |
| @effected/workspaces | dependency | updated | 0.51.2 | 0.52.0 |
| @savvy-web/silk-effects | dependency | updated | 15.0.2 | 15.0.3 |

[#963][#963]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#963]: https://github.com/savvy-web/systems/pull/963

## 1.0.49

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.2.0 | 4.2.1 |
| effect | dependency | updated | 4.2.0 | 4.2.1 |

[#959][#959]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#959]: https://github.com/savvy-web/systems/pull/959

## 1.0.48

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.15.0 | 0.16.0 |
| @effected/commands | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/git | dependency | updated | 0.42.0 | 0.43.0 |
| @effected/markdown | dependency | updated | 0.37.0 | 0.38.0 |
| @effected/markdown-lint | dependency | updated | 0.5.0 | 0.5.1 |
| @effected/npm | dependency | updated | 0.37.1 | 0.37.2 |
| @effected/templates | dependency | updated | 0.23.1 | 0.23.2 |
| @effected/workspaces | dependency | updated | 0.51.1 | 0.51.2 |
| @effected/yaml | dependency | updated | 0.33.0 | 0.34.0 |
| @savvy-web/silk-effects | dependency | updated | 15.0.1 | 15.0.2 |

[#955][#955]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#955]: https://github.com/savvy-web/systems/pull/955

## 1.0.47

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.14.0 | 0.15.0 |
| @effected/commands | dependency | updated | 0.23.0 | 0.25.0 |
| @effected/git | dependency | updated | 0.40.0 | 0.42.0 |
| @effected/github | dependency | updated | 0.36.0 | 0.38.0 |
| @effected/jsonc | dependency | updated | 0.26.0 | 0.27.0 |
| @effected/markdown | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/markdown-lint | dependency | updated | 0.4.0 | 0.5.0 |
| @effected/npm | dependency | updated | 0.36.0 | 0.37.1 |
| @effected/semver | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/templates | dependency | updated | 0.22.0 | 0.23.1 |
| @effected/toml | dependency | updated | 0.23.0 | 0.24.0 |
| @effected/workspaces | dependency | updated | 0.50.0 | 0.51.1 |
| @effected/yaml | dependency | updated | 0.32.0 | 0.33.0 |
| @savvy-web/silk-effects | dependency | updated | 15.0.0 | 15.0.1 |

[#951][#951]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#951]: https://github.com/savvy-web/systems/pull/951

## 1.0.46

### Bug Fixes

- Without `GITHUB_TOKEN`, the changelog now warns once that attribution is off and says why, instead of once per commit
- Reads the token and GitHub server through silk-effects' shared `Changesets.changelogInfoFromEnv`, so every host resolves them the same way

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 14.2.1 | 15.0.0 |

## 1.0.45

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.7 | 4.2.0 |
| @effected/changesets | dependency | updated | 0.13.0 | 0.14.0 |
| @effected/commands | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/git | dependency | updated | 0.39.0 | 0.40.0 |
| @effected/github | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/jsonc | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/markdown | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/markdown-lint | dependency | updated | 0.3.5 | 0.4.0 |
| @effected/npm | dependency | updated | 0.35.1 | 0.36.0 |
| @effected/semver | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/templates | dependency | updated | 0.21.3 | 0.22.0 |
| @effected/toml | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/workspaces | dependency | updated | 0.49.9 | 0.50.0 |
| @effected/yaml | dependency | updated | 0.31.0 | 0.32.0 |
| @savvy-web/silk-effects | dependency | updated | 14.2.0 | 14.2.1 |
| effect | dependency | updated | 4.1.7 | 4.2.0 |

## 1.0.44

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | dependency | updated | 0.38.0 | 0.39.0 |
| @effected/workspaces | dependency | updated | 0.49.8 | 0.49.9 |
| @savvy-web/silk-effects | dependency | updated | 14.1.0 | 14.2.0 |

## 1.0.43

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.9.0 | 0.13.0 |
| @effected/git | dependency | updated | 0.34.0 | 0.37.0 |
| @effected/markdown | dependency | updated | 0.32.0 | 0.35.0 |
| @effected/markdown-lint | dependency | updated | 0.3.2 | 0.3.5 |
| @effected/templates | dependency | updated | 0.20.1 | 0.21.3 |
| @effected/toml | dependency | updated | 0.20.0 | 0.22.0 |
| @effected/workspaces | dependency | updated | 0.49.3 | 0.49.7 |
| @savvy-web/silk-effects | dependency | updated | 14.0.3 | 14.1.0 |

## 1.0.42

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.6 | 4.1.6 |
| @effected/changesets | dependency | updated | 0.7.0 | 0.9.0 |
| @effected/markdown | dependency | updated | 0.30.0 | 0.32.0 |
| @effected/markdown-lint | dependency | updated | 0.3.0 | 0.3.2 |
| @effected/templates | dependency | updated | 0.20.0 | 0.20.1 |
| @effected/workspaces | dependency | updated | 0.49.2 | 0.49.2 |
| @effected/yaml | dependency | updated | 0.30.0 | 0.31.0 |
| @savvy-web/silk-effects | dependency | updated | 14.0.2 | 14.0.3 |
| effect | dependency | updated | 4.1.6 | 4.1.6 |

## 1.0.41

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.6.2 | 0.7.0 |
| @effected/markdown | dependency | updated | 0.29.0 | 0.30.0 |
| @effected/markdown-lint | dependency | updated | 0.2.0 | 0.3.0 |
| @savvy-web/silk-effects | dependency | updated | 14.0.1 | 14.0.2 |

## 1.0.40

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/github | dependency | updated | 0.34.0 | 0.34.1 |
| @effected/workspaces | dependency | updated | 0.49.0 | 0.49.1 |

## 1.0.39

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.6.1 | 0.6.2 |
| @effected/git | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/github | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/workspaces | dependency | updated | 0.48.2 | 0.49.0 |
| @savvy-web/silk-effects | dependency | updated | 14.0.0 | 14.0.1 |

## 1.0.38

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.4 | 4.1.5 |
| @effected/git | dependency | updated | 0.32.0 | 0.33.0 |
| @effected/workspaces | dependency | updated | 0.48.1 | 0.48.2 |
| @savvy-web/silk-effects | dependency | updated | 13.0.1 | 14.0.0 |
| effect | dependency | updated | 4.1.4 | 4.1.5 |

## 1.0.37

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.6.0 | 0.6.1 |
| @effected/github | dependency | updated | 0.32.1 | 0.33.0 |
| @effected/npm | dependency | updated | 0.35.0 | 0.35.1 |
| @effected/workspaces | dependency | updated | 0.48.0 | 0.48.1 |
| @savvy-web/silk-effects | dependency | updated | 13.0.0 | 13.0.1 |

## 1.0.36

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.5.1 | 0.6.0 |
| @effected/commands | dependency | updated | 0.21.0 | 0.22.0 |
| @effected/workspaces | dependency | updated | 0.47.1 | 0.48.0 |
| @savvy-web/silk-effects | dependency | updated | 12.1.3 | 13.0.0 |
| @effect/platform-node | dependency | added | — | 4.1.4 |
| @effected/npm | dependency | added | — | 0.35.0 |
| @effected/semver | dependency | added | — | 0.24.0 |

## 1.0.35

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | 0.5.0 | 0.5.1 |
| @effected/workspaces | dependency | updated | 0.47.0 | 0.47.1 |
| @savvy-web/silk-effects | dependency | updated | 12.1.2 | 12.1.3 |

## 1.0.34

### Bug Fixes

- The `savvy` and `savvy-mcp` tools now pin their whole dependency closure exactly. A fresh install runs the same `effect`, `@effected/*` and in-repo package versions they were tested with, so a later Effect or kit patch can no longer change their behaviour or break them at import without a new release. `@savvy-web/silk`, `@savvy-web/cli`, `@savvy-web/mcp` and `@savvy-web/changelog` publish plain versions for every kit dependency and for `@savvy-web/silk-effects`. `@savvy-web/silk-effects` does the same for `@savvy-web/silk-core` and its regular kit dependencies.

- `@savvy-web/silk-effects` and `@savvy-web/silk-core` keep their `peerDependencies` as ranges, so code that imports them as libraries still shares one copy of `effect` and the kit with its host. `@savvy-web/mcp`, `@savvy-web/silk` and `@savvy-web/changelog` now also declare `@effected/jsonc`, `@effected/toml` and `@effected/yaml`, which `@effected/markdown` needs to read changeset front matter.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | ^0.4.1 | 0.5.0 |
| @effected/commands | dependency | updated | ^0.21.0 | 0.21.0 |
| @effected/git | dependency | updated | ^0.32.0 | 0.32.0 |
| @effected/github | dependency | updated | ^0.32.1 | 0.32.1 |
| @effected/markdown | dependency | updated | ^0.29.0 | 0.29.0 |
| @effected/markdown-lint | dependency | updated | ^0.2.0 | 0.2.0 |
| @effected/templates | dependency | updated | ^0.20.0 | 0.20.0 |
| @effected/workspaces | dependency | updated | ^0.46.0 | 0.47.0 |
| @savvy-web/silk-effects | dependency | updated | 12.1.1 | 12.1.2 |
| effect | dependency | updated | 4.1.3 | 4.1.4 |
| @effected/jsonc | dependency | added | — | 0.25.0 |
| @effected/toml | dependency | added | — | 0.20.0 |
| @effected/yaml | dependency | added | — | 0.30.0 |

## 1.0.33

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/changesets | dependency | updated | ^0.4.0 | ^0.4.1 |
| @effected/github | dependency | updated | ^0.32.0 | ^0.32.1 |
| @effected/workspaces | dependency | updated | ^0.45.0 | ^0.46.0 |
| @savvy-web/silk-effects | dependency | updated | 12.1.0 | 12.1.1 |

## 1.0.32

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 12.0.0 | 12.1.0 |
| @effected/markdown | dependency | added | — | ^0.29.0 |
| @effected/markdown-lint | dependency | added | — | ^0.2.0 |

## 1.0.31

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/git | dependency | updated | ^0.30.0 | ^0.32.0 |
| @effected/templates | dependency | updated | ^0.18.0 | ^0.20.0 |
| @effected/workspaces | dependency | updated | ^0.43.0 | ^0.45.0 |
| @savvy-web/silk-effects | dependency | updated | 11.0.2 | 12.0.0 |
| effect | dependency | updated | ~4.1.2 | 4.1.3 |
| @effected/changesets | dependency | added | — | ^0.4.0 |
| @effected/github | dependency | added | — | ^0.32.0 |

[#871][#871]

### Maintenance

- The changelog generator now builds its `ChangelogInfo` from its own environment and runs on `@effected/changesets` and `@effected/github` instead of `@changesets/*`. Generated changelog output is unchanged. [#871][#871]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#871]: https://github.com/savvy-web/systems/pull/871

## 1.0.30

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/templates | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/workspaces | dependency | updated | ^0.42.0 | ^0.43.0 |
| @savvy-web/silk-effects | dependency | updated | 11.0.1 | 11.0.2 |

[#865][#865]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#865]: https://github.com/savvy-web/systems/pull/865

## 1.0.29

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/git | dependency | updated | ^0.29.0 | ^0.30.0 |
| @effected/templates | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/workspaces | dependency | updated | ^0.41.0 | ^0.42.0 |
| @savvy-web/silk-effects | dependency | updated | 11.0.0 | 11.0.1 |
| effect | dependency | updated | ~4.1.1 | ~4.1.2 |

[#862][#862]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#862]: https://github.com/savvy-web/systems/pull/862

## 1.0.28

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/git | dependency | updated | ^0.27.0 | ^0.29.0 |
| @effected/templates | dependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/workspaces | dependency | updated | ^0.40.0 | ^0.41.0 |
| @savvy-web/silk-effects | dependency | updated | 10.2.1 | 11.0.0 |
| effect | dependency | updated | ^4.0.7 | ~4.1.1 |

[#855][#855]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#855]: https://github.com/savvy-web/systems/pull/855

## 1.0.27

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/git | dependency | updated | ^0.26.0 | ^0.27.0 |
| @effected/templates | dependency | updated | ^0.14.1 | ^0.15.0 |
| @effected/workspaces | dependency | updated | ^0.39.1 | ^0.40.0 |
| @savvy-web/silk-effects | dependency | updated | 10.2.0 | 10.2.1 |
| effect | dependency | updated | ^4.0.6 | ^4.0.7 |

[#841][#841]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#841]: https://github.com/savvy-web/systems/pull/841

## 1.0.26

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/git | dependency | updated | ^0.25.1 | ^0.26.0 |
| @effected/workspaces | dependency | updated | ^0.39.0 | ^0.39.1 |
| @savvy-web/silk-effects | dependency | updated | 10.1.0 | 10.2.0 |

[#835][#835]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#835]: https://github.com/savvy-web/systems/pull/835

## 1.0.25

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.15.1 | ^0.16.0 |
| @effected/git | dependency | updated | ^0.25.0 | ^0.25.1 |
| @effected/workspaces | dependency | updated | ^0.38.1 | ^0.39.0 |
| @savvy-web/silk-effects | dependency | updated | 10.0.1 | 10.1.0 |

[#825][#825]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#825]: https://github.com/savvy-web/systems/pull/825

## 1.0.24

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.38.0 | ^0.38.1 |
| @savvy-web/silk-effects | dependency | updated | 10.0.0 | 10.0.1 |

[#821][#821]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#821]: https://github.com/savvy-web/systems/pull/821

## 1.0.23

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.15.0 | ^0.15.1 |
| @effected/git | dependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/templates | dependency | updated | ^0.14.0 | ^0.14.1 |
| @effected/workspaces | dependency | updated | ^0.36.1 | ^0.38.0 |
| @savvy-web/silk-effects | dependency | updated | 9.6.0 | 10.0.0 |

[#815][#815]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#815]: https://github.com/savvy-web/systems/pull/815

## 1.0.22

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/git | dependency | updated | ^0.23.0 | ^0.24.0 |
| @effected/templates | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/workspaces | dependency | updated | ^0.35.0 | ^0.36.1 |
| @savvy-web/silk-effects | dependency | updated | 9.5.5 | 9.6.0 |
| effect | dependency | updated | ^4.0.5 | ^4.0.6 |

[#809][#809]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#809]: https://github.com/savvy-web/systems/pull/809

## 1.0.21

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 9.5.4 | 9.5.5 |

## 1.0.20

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/git | dependency | updated | ^0.22.0 | ^0.23.0 |
| @effected/templates | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/workspaces | dependency | updated | ^0.34.0 | ^0.35.0 |
| @savvy-web/silk-effects | dependency | updated | 9.5.3 | 9.5.4 |
| effect | dependency | updated | ^4.0.4 | ^4.0.5 |

[#797][#797]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#797]: https://github.com/savvy-web/systems/pull/797

## 1.0.19

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/git | dependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/templates | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/workspaces | dependency | updated | ^0.33.0 | ^0.34.0 |
| @savvy-web/silk-effects | dependency | updated | 9.5.2 | 9.5.3 |
| effect | dependency | updated | ^4.0.3 | ^4.0.4 |

[#791][#791]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#791]: https://github.com/savvy-web/systems/pull/791

## 1.0.18

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 9.5.1 | 9.5.2 |

## 1.0.17

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/git | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/templates | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/workspaces | dependency | updated | ^0.32.0 | ^0.33.0 |
| @savvy-web/silk-effects | dependency | updated | 9.5.0 | 9.5.1 |
| effect | dependency | updated | ^4.0.2 | ^4.0.3 |

[#783][#783]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#783]: https://github.com/savvy-web/systems/pull/783

## 1.0.16

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 9.4.1 | 9.5.0 |
| effect | dependency | updated | ^4.0.1 | ^4.0.2 |

[#764][#764]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#764]: https://github.com/savvy-web/systems/pull/764

## 1.0.15

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.31.0 | ^0.32.0 |
| @savvy-web/silk-effects | dependency | updated | 9.4.0 | 9.4.1 |
| effect | dependency | updated | ^4.0.0 | ^4.0.1 |

[#746][#746]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#746]: https://github.com/savvy-web/systems/pull/746

## 1.0.14

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/git | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/templates | dependency | updated | ^0.9.1 | ^0.10.0 |
| @effected/workspaces | dependency | updated | ^0.30.3 | ^0.31.0 |
| @savvy-web/silk-effects | dependency | updated | 9.3.1 | 9.4.0 |
| effect | dependency | updated | 4.0.0-rc.118 | ^4.0.0 |

[#736][#736]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#736]: https://github.com/savvy-web/systems/pull/736

## 1.0.13

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.30.2 | ^0.30.3 |
| @savvy-web/silk-effects | dependency | updated | 9.3.0 | 9.3.1 |

[#732][#732]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#732]: https://github.com/savvy-web/systems/pull/732

## 1.0.12

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | dependency | updated | ^0.18.1 | ^0.19.0 |
| @effected/workspaces | dependency | updated | ^0.30.1 | ^0.30.2 |
| @savvy-web/silk-effects | dependency | updated | 9.2.2 | 9.3.0 |

[#727][#727]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#727]: https://github.com/savvy-web/systems/pull/727

## 1.0.11

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/git | dependency | updated | ^0.18.0 | ^0.18.1 |
| @effected/templates | dependency | updated | ^0.9.0 | ^0.9.1 |
| @effected/workspaces | dependency | updated | ^0.30.0 | ^0.30.1 |
| @savvy-web/silk-effects | dependency | updated | 9.2.1 | 9.2.2 |

[#718][#718]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#718]: https://github.com/savvy-web/systems/pull/718

## 1.0.10

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/git | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/templates | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/workspaces | dependency | updated | ^0.28.0 | ^0.30.0 |
| @savvy-web/silk-effects | dependency | updated | 9.2.0 | 9.2.1 |
| effect | dependency | updated | 4.0.0-rc.117 | 4.0.0-rc.118 |

[#711][#711]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#711]: https://github.com/savvy-web/systems/pull/711

## 1.0.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.27.0 | ^0.28.0 |
| @savvy-web/silk-effects | dependency | updated | 9.1.4 | 9.2.0 |

[#703][#703]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#703]: https://github.com/savvy-web/systems/pull/703

## 1.0.8

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.26.0 | ^0.27.0 |
| @savvy-web/silk-effects | dependency | updated | 9.1.3 | 9.1.4 |

[#701][#701]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#701]: https://github.com/savvy-web/systems/pull/701

## 1.0.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.25.0 | ^0.26.0 |
| @savvy-web/silk-effects | dependency | updated | 9.1.2 | 9.1.3 |
| @effected/templates | dependency | added | — | ^0.8.0 |

[#694][#694]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#694]: https://github.com/savvy-web/systems/pull/694

## 1.0.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/git | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/workspaces | dependency | updated | ^0.24.1 | ^0.25.0 |
| @savvy-web/silk-effects | dependency | updated | 9.1.1 | 9.1.2 |
| effect | dependency | updated | 4.0.0-rc.116 | 4.0.0-rc.117 |

[#689][#689]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#689]: https://github.com/savvy-web/systems/pull/689

## 1.0.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.24.0 | ^0.24.1 |
| @savvy-web/silk-effects | dependency | updated | 9.1.0 | 9.1.1 |

[#685][#685]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#685]: https://github.com/savvy-web/systems/pull/685

## 1.0.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | ^0.23.0 | ^0.24.0 |
| @savvy-web/silk-effects | dependency | updated | 9.0.2 | 9.1.0 |

[#681][#681]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#681]: https://github.com/savvy-web/systems/pull/681

## 1.0.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.7.2 | ^0.8.0 |
| @effected/git | dependency | updated | ^0.15.2 | ^0.16.0 |
| @effected/workspaces | dependency | updated | ^0.22.1 | ^0.23.0 |
| @savvy-web/silk-effects | dependency | updated | 9.0.1 | 9.0.2 |
| effect | dependency | updated | 4.0.0-rc.115 | 4.0.0-rc.116 |

[#672][#672]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#672]: https://github.com/savvy-web/systems/pull/672

## 1.0.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.7.1 | ^0.7.2 |
| @effected/git | dependency | updated | ^0.15.1 | ^0.15.2 |
| @effected/workspaces | dependency | updated | ^0.22.0 | ^0.22.1 |
| @savvy-web/silk-effects | dependency | updated | 9.0.0 | 9.0.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 1.0.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 8.2.1 | 9.0.0 |

## 1.0.0

### Breaking Changes

- The package is now ESM-only. The `require` export condition is gone, and the build no longer bundles its dependencies for a CommonJS consumer.

- This requires `@changesets/cli` v3 or later, which loads changelog generators via dynamic `import()` rather than `require()`. Consumers still on `@changesets/cli` 2.x will fail to load this package as their configured changelog generator.

- `@savvy-web/silk-effects`, `effect`, `@effected/commands`, `@effected/git`, and `@effected/workspaces` move from bundled devDependencies to externalized regular `dependencies` — they are resolved at install time rather than inlined into the build output.

#### Migration

- Upgrade `@changesets/cli` to v3 or later alongside this package. [#664][#664]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @savvy-web/silk-effects | dependency | updated | 8.2.0 | 8.2.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#664]: https://github.com/savvy-web/systems/pull/664

## 0.2.0

### Bug Fixes

- Force releasing all packages to fix pnpm v12 flakiness.

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 0.1.3

### Bug Fixes

- Force bumping all public packages due to npm flakiness in releasing tooling. [#651][#651]

### Thanks

Thanks to [@savvy-web-bot](https://github.com/apps/savvy-web-bot) for their contributions!

[#651]: https://github.com/savvy-web/systems/pull/651

## 0.1.2

### Maintenance

- Reads `VITEST`/`GITHUB_ACTIONS` itself and builds the changelog functions via `Changesets.makeChangelogFunctions({ logMode })`, now that `@savvy-web/silk-effects` no longer sniffs the environment. Behaviour under the changesets CLI is unchanged: `::warning::` annotations in GitHub Actions, silence under vitest, stderr otherwise. [#638][#638]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#638]: https://github.com/savvy-web/systems/pull/638

## 0.1.1

### Bug Fixes

- Default export now typed as the nominal `ChangelogFunctions` from `@changesets/types` instead of typeof-chaining through the `@savvy-web/silk-effects` namespace
- Published `index.d.ts` shrinks from \~644KB to \~2KB; the redundant per-module declarations pass and `declare module "./Effect.js"` build warnings are gone
- No runtime behavior change [#240][#240]

### Patch Changes

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#240]: https://github.com/savvy-web/systems/pull/240

## 0.1.0

### Features

- ### Standalone changesets changelog generator
  `@savvy-web/changelog` ships the Silk Suite's `changesets` changelog generator as its own installable package — a thin re-export of `@savvy-web/silk-effects`'s `Changesets.changelogFunctions`, with `silk-effects` remaining the single source of truth.
  - Dual ESM + CJS output: the CJS artifact is fully self-contained (`silk-effects` inlined) so the vanilla Changesets CLI can `require()` it directly; ESM is served for the changesets v3 engine's `import()`.
  - Reference it as the `changelog` entry in `.changeset/config.json`:

  ````json
  {
    "changelog": ["@savvy-web/changelog", { "repo": "owner/repo" }]
  }
  ``` [#223](https://github.com/savvy-web/systems/pull/223) Thanks [@spencerbeggs](https://github.com/spencerbeggs)!
  ````

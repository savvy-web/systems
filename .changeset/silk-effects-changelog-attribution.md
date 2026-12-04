---
"@savvy-web/silk-effects": major
---

## Breaking Changes

### `Changesets.changelogFunctions` is removed

The zero-config changelog build had no `changelogInfo`. It never looked a commit up, so every line rendered without a PR link or author credit, and the only sign was a warning per commit. A host that default-exported it lost attribution silently. Every host now builds its functions with `Changesets.makeChangelogFunctions` and chooses where commit metadata comes from.

**Migration:** replace `export default Changesets.changelogFunctions` with a build that passes `changelogInfo`:

```typescript
import { Changesets } from "@savvy-web/silk-effects";

export default Changesets.makeChangelogFunctions({
  logMode: process.env.GITHUB_ACTIONS === "true" ? "github" : "stderr",
  changelogInfo: Changesets.changelogInfoFromEnv(process.env, { userAgent: "my-host" }),
});
```

Or name `@savvy-web/changelog` as the changelog id, which does exactly this.

### `Changelog.formatReleaseLine` and `formatDependencyReleaseLine` take an options object

Their trailing `logMode` argument is now a `MakeChangelogFunctionsOptions` object, so a caller can pass `changelogInfo` as well as the log mode. Calls with the same `changelogInfo` layer (or none) and log mode now share one build, so the attribution-off warning appears once across a run rather than once per line, and concurrent lookups batch into one GitHub query.

**Migration:** change `Changelog.formatReleaseLine(changeset, type, options, "github")` to `Changelog.formatReleaseLine(changeset, type, options, { logMode: "github", changelogInfo })`.

## Features

### `Changesets.changelogInfoFromEnv`

Builds the `changelogInfo` for `makeChangelogFunctions` from an environment record. It reads `GITHUB_TOKEN`, and the server from `GITHUB_API_URL`, or `GITHUB_GRAPHQL_URL` mapped to its REST root. It returns `undefined` when no token is set. The host passes its own environment; the engine still reads none.

### One warning when attribution is off

A build with no `changelogInfo` now warns once, on its first lookup, and says why: no `changelogInfo` was given, so lines render without PR links or author credit. It used to repeat `no GitHub client configured` for every commit. A configured build whose lookup fails still warns per commit.

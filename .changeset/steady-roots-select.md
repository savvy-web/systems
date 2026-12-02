---
"@savvy-web/mcp": minor
---

## Features

### `cwd` selects the workspace

Every workspace tool now runs against the workspace its `cwd` names, even when the server was started somewhere else, such as GitHub Copilot starting it in the plugin directory. Runtimes are built per workspace root and cached. `ToolsLayer` takes an optional second argument that builds the runtime for a root.

## Bug Fixes

* A tool call that omits `cwd` while the server's own directory is not a workspace now fails with a message telling the caller to pass `cwd` set to the project root, instead of a bare "no workspace root" error.

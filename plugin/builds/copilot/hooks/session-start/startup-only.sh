#!/usr/bin/env bash
set -euo pipefail

# SessionStart hook (matcher: startup — fires only on fresh session start, not
# resume or compact): run the savvy commit session-start side-effect and inject
# a brief Silk-system intro plus the code-quality orientation context.
#
# Merges: commit-main.sh + lint-staged-env.sh
#
# Contract: reads the SessionStart envelope on stdin and resolves the working
# tree through hook_project_dir (envelope .cwd first — worktree-correct, see
# savvy-web/systems#274). Outside a Silk workspace (silk_is_workspace) it does
# nothing: the plugin is enabled per user, and the rules below are silk's.
# In one, it runs `savvy commit hook session-start` as a side-effect and emits
# additionalContext with a Silk-system intro, the lint-rule contract, the
# pre-commit lint-staged pipeline (including the intentional exec-bit strip),
# and the LSP-first tool preference order. It names a script or a config file
# only when the project has it.
# (Design-doc orientation is owned by the design-docs plugin and is intentionally
# not duplicated here.)
#
# Unlike the other hooks this one does NOT call hook_require_input: a malformed
# body must still emit the code-quality context (it is unconditional session
# orientation, not a decision about a tool call). The library reads a non-JSON
# body as {}, so hook_project_dir falls back to CLAUDE_PROJECT_DIR / $PWD, and
# hook_event still names SessionStart wherever PLUGINFINITY_EVENT is set (every
# built entry), so the context goes out on a bad payload too.

# shellcheck source=../lib/pluginfinity/hook.sh
. "$(dirname "$0")/../lib/pluginfinity/hook.sh"
# shellcheck source=../lib/silk/hook-env.sh
. "$(dirname "$0")/../lib/silk/hook-env.sh"

PROJECT_DIR=$(hook_project_dir)

if ! silk_is_workspace "$PROJECT_DIR"; then
	hook_noop
	exit 0
fi

# Package-manager detection is shared with orientation.sh via hook-env.sh.
PM=$(detect_package_manager "$PROJECT_DIR")
RUN=$(package_manager_exec "$PM")

# Side-effect: run savvy commit hook session-start from the project. On
# failure, log the error and continue — a hook side-effect failure must never
# block the session. The CLI's stdout is discarded: this hook sends its own
# context below.
(
	hook_cd_project || true
	RUNNER=$(silk_cli_runner)
	err=$(mktemp -t silk-commit-session-start.XXXXXX)
	if ! $RUNNER savvy commit hook session-start >/dev/null 2>"$err"; then
		hook_log "savvy commit hook session-start failed: $(tr '\n' ' ' <"$err")"
	fi
	rm -f "$err"
) || true

# The host's spelling of the MCP tool (savvy-mcp-biome_check on Copilot).
BIOME_CHECK=$(hook_tool_name mcp__plugin_silk_savvy-mcp__biome_check || printf 'mcp__plugin_silk_savvy-mcp__biome_check')

# Optional lines, each named only when the project has it: a consumer
# repository may have no typecheck or lint:md script, and keeps its
# lint-staged config wherever it likes.
has_script() {
	[ -f "${PROJECT_DIR}/package.json" ] \
		&& jq -e --arg s "$1" '(.scripts // {}) | has($s)' "${PROJECT_DIR}/package.json" >/dev/null 2>&1
}
EXTRA_SCRIPTS=""
if has_script lint:md; then
	EXTRA_SCRIPTS="${EXTRA_SCRIPTS}
     ${PM} run lint:md   /   ${PM} run lint:md:fix     (markdownlint-cli2)"
fi
if has_script typecheck; then
	EXTRA_SCRIPTS="${EXTRA_SCRIPTS}
     ${PM} run typecheck"
fi
LINT_STAGED_CONFIG="${PROJECT_DIR}/lib/configs/lint-staged.config.ts"
if [ -f "$LINT_STAGED_CONFIG" ]; then
	EXTRA_SCRIPTS="${EXTRA_SCRIPTS}
     ${RUN} lint-staged --config \"${LINT_STAGED_CONFIG}\""
fi

CONTEXT=$(cat <<CONTEXT
<silk_system>
You are working in a Silk-enabled workspace. This startup note carries the
code-quality contract you need from your FIRST edit.
</silk_system>

<important>
<code_quality_lint_rules>

Pre-commit enforces these Biome and TypeScript rules. Apply them from the first
edit, so the commit does not fail on them.

Biome lint rules (all Error-level):
- useImportExtensions: relative imports MUST carry an explicit extension — TS-family sources use their emitted form (.ts/.tsx -> .js, .mts -> .mjs, .cts -> .cjs); asset imports (.json, .css) keep their real extension
- useImportType: Type-only imports MUST use import type { Foo }, not import { type Foo }
- useNodejsImportProtocol: Node.js built-ins MUST use node: protocol (node:fs, node:path)
- noUnusedVariables: Unused variables are an error (rest siblings excepted)
- noImportCycles: Circular imports are an error — no import cycles

TypeScript strict flags (enabled — violations are compile errors):
- verbatimModuleSyntax: use import type for type-only imports
- exactOptionalPropertyTypes: optional properties cannot be explicitly set to undefined

</code_quality_lint_rules>
</important>

<pre_commit_pipeline>

Husky runs lint-staged with silk's preset over STAGED files on every commit. It
AUTOFIXES most things and re-stages the result:

  package.json          sort-package-json, then biome check --write
  *.{js,ts,cjs,mjs,jsx,tsx,json,jsonc,d.cts,d.mts}
                        biome check --write — formats, applies safe fixes,
                        organizes imports
  *.{md,mdx}            markdownlint-cli2 --fix
  *.{yml,yaml}          savvy lint fmt yaml
  pnpm-workspace.yaml   savvy lint fmt pnpm-workspace
  *.sh                  chmod -x  <- STRIPS THE EXECUTABLE BIT
  *.{ts,cts,mts,tsx}    tsgo --noEmit (or tsc --noEmit) — BLOCKING, no autofix.
                        A type error fails the commit. Nothing else here will.

1. DO NOT HAND-FORMAT. Do not hand-sort imports, hand-wrap lines, hand-order
   package.json keys, or run a formatting pass "to be safe". The commit does it.

2. THE EXEC-BIT STRIP IS INTENTIONAL — NOT MODE DRIFT, NOT A BUG.
   A committed .sh file lands as 100644, and scripts are run as \`bash <script>\`.
   chmod +x a script when you need to run it directly. Do NOT "fix" a
   755-to-644 mode change in a diff, do NOT flag it in a review, and do NOT
   open an issue about it (savvy-web/systems#289).

</pre_commit_pipeline>

<reminder>
<code_quality_formatting>
Applied for you at commit: tabs, line width 120, sorted imports and keys.
Markdown (markdownlint-cli2): code fences need a language (MD040), HTML is
limited to br, details, summary, img, sup and sub, and tables are compact.
</code_quality_formatting>

<running_tools>
Preference order when you need to check or fix code quality:

1. Biome LSP — automatic. Edit a file, read the diagnostics you are handed. Do
   not run Biome just to look at a file you just edited.
2. ${BIOME_CHECK} — for anything wider than one file,
   and for EVERY fix pass: paths[], mode:"check"|"lint", write:true (safe fixes),
   unsafe:true, strict:true.
3. Bash — direct Biome is DENIED: it does not resolve this repo's config, so it
   can lint and corrupt .repos/** vendored submodules. The sanctioned Bash path
   is one of the three root scripts, through any package manager:
     ${PM} run lint   /   ${PM} run lint:fix   /   ${PM} run lint:fix:unsafe${EXTRA_SCRIPTS}
</running_tools>
</reminder>
CONTEXT
)

hook_context "$CONTEXT"

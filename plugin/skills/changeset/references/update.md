# Updating a changeset

You have already decided that a specific changeset needs to be modified, and what to change. This page is the file-level mechanics, the structural validation and the report.

The modified file must still satisfy the `changeset-style` skill: the 13 valid section headings, CSH001–CSH005 and the depth tiers.

## Step 1 — Read the target

Resolve the target filename to a full path under `.changeset/` and read its current contents. If the file does not exist, record the failure in your report.

## Step 2 — Apply the edits

The kinds of edit:

- **Content** — add, remove, or rewrite sections; revise bullets or prose under a section.
- **Bump type** — change the bump level in the frontmatter.
- **Package** — change which package the file names. One file names one package: never add a second entry.

When applying edits:

- Preserve valid structure: YAML frontmatter block, valid `##` headings from the 13 known categories, no content before the first `##` heading, no `#` h1 headings, no heading depth skips.
- Preserve section ordering unless explicitly asked to reorder.
- Do not rewrite content you did not decide to change.
- Re-apply the exclusion rules from the agent's prompt — if an edit would add a bullet about AI-context, internal-design-doc, or behavior-neutral config changes, drop it.

## Step 3 — Write back

Write the modified content back to the same file path. Do not rename the file or change directories.

## Step 4 — Validate and report

Call `{{tool mcp__plugin_silk_savvy-mcp__changeset_validate}}` on the file. Then put in your report:

- The file path written
- A diff-style summary of what changed (frontmatter changes, section additions, removals and rewrites)
- Any structural concern the edit raised, such as removing the only section in the file

# Merging changesets

You have already grouped changesets by identical frontmatter mapping and chosen a group to merge. This page is the content combination, the file-level write and delete, and the report.

The merged output must still satisfy the `changeset-style` skill, CSH001–CSH005 included.

## What you start with

- The list of source filenames in the group (all share an identical package-to-bump-type mapping)
- A target filename, or a directive to generate a fresh `<adjective>-<noun>-<verb>.md` filename
- Optional content directives (e.g., "drop bullets matching `<exclusion category>` during the merge")

## Step 1 — Validate inputs

Read each source file. Verify their frontmatter mappings are in fact identical. If they diverge, do not merge: report the group as failed.

## Step 2 — Combine content sections

- Collect all `##` sections from every source file.
- Where multiple sources contain the same `##` heading, merge their content under a single occurrence of that heading.
- Use `### Sub-headings` to keep distinct contributions separable when they're substantial (named features, independent fix descriptions). Omit sub-headings when items are homogeneous and read naturally as a flat list.
- Re-apply the exclusion rules from the agent's prompt: drop bullets describing AI-context updates, internal design docs, or behavior-neutral config changes.
- Preserve any code fences and their language identifiers verbatim — they were intentionally authored.

## Step 3 — Resolve the target filename

If you were given a target filename, use it. Otherwise generate a fresh `<adjective>-<noun>-<verb>.md` (e.g., `brave-dogs-laugh.md`). Never reuse any source filename.

## Step 4 — Write the merged file and remove sources

1. Write the merged changeset to `.changeset/<target>.md` with the shared frontmatter and combined content.
2. Delete each source file.

## Step 5 — Validate and report

Call `{{tool mcp__plugin_silk_savvy-mcp__changeset_validate}}` on the merged file. Then put in your report:

- The target filename written
- The list of source filenames removed
- Which sections were combined and where sub-headings were introduced

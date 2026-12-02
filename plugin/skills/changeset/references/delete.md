# Deleting a changeset

You have already decided that one or more changeset files should be removed. This page is the file-level mechanics and the report.

## Step 1 — Resolve targets

Resolve each target (given with or without the `.changeset/` prefix or `.md` extension) to a full path under `.changeset/`. If a target does not exist, record the failure but continue with the rest.

## Step 2 — Capture a one-line summary per target

Before deletion, read each target and capture:

- **Packages**: package-to-bump-type mappings from the frontmatter.
- **Summary**: the first non-empty content line in the body.

This is data for your final report, not a confirmation prompt. The decision to delete is already made.

## Step 3 — Delete

Pass every resolved target's file name to the changeset skill's delete script in one run.

<!-- pluginfinity:only claude -->
The command is under "Deleting a changeset file" in the changeset skill's body, and in step 10 of the changeset-manager agent.
<!-- /pluginfinity:only -->
<!-- pluginfinity:only copilot -->
```bash
bash "{{skill_dir changeset}}/scripts/delete.sh" <filename>.md [<filename>.md ...]
```
<!-- /pluginfinity:only -->

It deletes only plain `.md` file names in the project's `.changeset/` directory, never `README.md`, and prints `deleted <name>` or `skipped <name>: <reason>` for each. Do not delete a changeset with `rm`. Record each skipped name for the report.

## Step 4 — Report

Put in your report:

- Files deleted, each with its captured summary
- Files that failed to delete, and why

Do not prompt the user here.

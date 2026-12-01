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

For each resolved target:

```bash
rm .changeset/<filename>.md
```

Continue past individual failures. Record them for the report.

## Step 4 — Report

Put in your report:

- Files deleted, each with its captured summary
- Files that failed to delete, and why

Do not prompt the user here.

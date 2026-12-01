import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ChangesetLinter } from "../../src/changesets/api/linter.js";

describe("ChangesetLinter.validateContent", () => {
	it("reports file-relative lines, counting the frontmatter block", () => {
		const [m] = ChangesetLinter.validateContent('---\n"@x/y": patch\n---\n\nStray paragraph\n');
		expect(m.rule).toBe("changeset-uncategorized-content");
		expect(m.line).toBe(5);
	});

	it("recognizes CRLF frontmatter and reports file-relative lines", () => {
		expect(
			ChangesetLinter.validateContent('---\r\n"@x/y": minor\r\n---\r\n\r\n## Features\r\n\r\n- Added lint rules\r\n'),
		).toEqual([]);
		const [m] = ChangesetLinter.validateContent('---\r\n"@x/y": patch\r\n---\r\n\r\nStray paragraph\r\n');
		expect(m.rule).toBe("changeset-uncategorized-content");
		expect(m.line).toBe(5);
	});

	it("does not treat a mid-document fence pair as frontmatter", () => {
		const messages = ChangesetLinter.validateContent("## Features\n\n- One\n\n---\nsome: yaml\n---\n\nMore\n");
		expect(messages.length).toBeGreaterThan(0);
	});

	it("ignores inline markdownlint comments, so a changeset cannot silence its own findings", () => {
		for (const directive of ["<!-- markdownlint-disable -->", "<!-- markdownlint-disable-file -->"]) {
			const [m] = ChangesetLinter.validateContent(`---\n"@x/y": patch\n---\n\n${directive}\n\nStray paragraph\n`);
			expect(m?.rule).toBe("changeset-uncategorized-content");
		}
	});

	it("returns no messages for valid content", () => {
		const content = '---\n"@savvy-web/changesets": minor\n---\n\n## Features\n\n- Added lint rules\n';
		const messages = ChangesetLinter.validateContent(content);
		expect(messages).toEqual([]);
	});

	it("detects h1 heading after stripping frontmatter", () => {
		const content = '---\n"@savvy-web/changesets": minor\n---\n\n# Title\n\nContent\n';
		const messages = ChangesetLinter.validateContent(content);
		expect(messages.length).toBeGreaterThanOrEqual(1);
		expect(messages.some((m) => m.message.includes("h1"))).toBe(true);
	});

	it("detects unknown section heading", () => {
		const content = "## Improvements\n\n- Something\n";
		const messages = ChangesetLinter.validateContent(content);
		expect(messages.some((m) => m.message.includes("Unknown section"))).toBe(true);
	});

	it("detects empty section", () => {
		const content = "## Features\n\n## Bug Fixes\n\nContent\n";
		const messages = ChangesetLinter.validateContent(content);
		expect(messages.some((m) => m.message.includes("Empty section"))).toBe(true);
	});

	it("detects code block missing language", () => {
		const content = "## Features\n\n```\ncode\n```\n";
		const messages = ChangesetLinter.validateContent(content);
		expect(messages.some((m) => m.message.includes("language identifier"))).toBe(true);
	});

	it("uses provided file path in messages", () => {
		const content = "# Bad\n";
		const messages = ChangesetLinter.validateContent(content, "my-changeset.md");
		expect(messages[0].file).toBe("my-changeset.md");
	});

	it("uses default file path when not provided", () => {
		const content = "# Bad\n";
		const messages = ChangesetLinter.validateContent(content);
		expect(messages[0].file).toBe("<input>");
	});

	it("returns structured LintMessage objects", () => {
		const content = "# Bad\n";
		const messages = ChangesetLinter.validateContent(content);
		expect(messages[0]).toEqual(
			expect.objectContaining({
				file: expect.any(String),
				rule: expect.any(String),
				line: expect.any(Number),
				column: expect.any(Number),
				message: expect.any(String),
			}),
		);
	});
});

describe("ChangesetLinter.validateFile", () => {
	let tempDir: string;

	beforeEach(() => {
		tempDir = mkdtempSync(join(tmpdir(), "changeset-lint-"));
	});

	afterEach(() => {
		rmSync(tempDir, { recursive: true });
	});

	it("validates a file from disk", () => {
		const filePath = join(tempDir, "valid.md");
		writeFileSync(filePath, '---\n"pkg": minor\n---\n\n## Features\n\n- Added X\n');
		const messages = ChangesetLinter.validateFile(filePath);
		expect(messages).toEqual([]);
	});

	it("reports errors for an invalid file", () => {
		const filePath = join(tempDir, "invalid.md");
		writeFileSync(filePath, '---\n"pkg": minor\n---\n\n# Bad Title\n');
		const messages = ChangesetLinter.validateFile(filePath);
		expect(messages.length).toBeGreaterThan(0);
		expect(messages[0].file).toBe(filePath);
	});
});

describe("ChangesetLinter.validate", () => {
	let tempDir: string;

	beforeEach(() => {
		tempDir = mkdtempSync(join(tmpdir(), "changeset-lint-dir-"));
	});

	afterEach(() => {
		rmSync(tempDir, { recursive: true });
	});

	it("validates multiple files in a directory", () => {
		writeFileSync(join(tempDir, "good.md"), '---\n"pkg": minor\n---\n\n## Features\n\n- Added X\n');
		writeFileSync(join(tempDir, "bad.md"), '---\n"pkg": patch\n---\n\n# Title\n');
		const messages = ChangesetLinter.validate(tempDir);
		expect(messages.length).toBeGreaterThan(0);
		expect(messages.every((m) => m.file.includes(tempDir))).toBe(true);
	});

	it("excludes README.md", () => {
		writeFileSync(join(tempDir, "README.md"), "# Title\n\nThis should be ignored\n");
		writeFileSync(join(tempDir, "valid.md"), '---\n"pkg": minor\n---\n\n## Features\n\n- Added X\n');
		const messages = ChangesetLinter.validate(tempDir);
		expect(messages).toEqual([]);
	});

	it("returns empty array for directory with no md files", () => {
		writeFileSync(join(tempDir, "notes.txt"), "some text");
		const messages = ChangesetLinter.validate(tempDir);
		expect(messages).toEqual([]);
	});

	it("aggregates messages from all files", () => {
		writeFileSync(join(tempDir, "a.md"), "# Bad\n");
		writeFileSync(join(tempDir, "b.md"), "## Unknown\n\n- content\n");
		const messages = ChangesetLinter.validate(tempDir);
		const files = new Set(messages.map((m) => m.file));
		expect(files.size).toBe(2);
	});
});

describe("ChangesetLinter enforces the dependency-table format", () => {
	it("rejects a prose Dependencies section", () => {
		const md = ["## Dependencies", "", "Bumped effect from 3.18.0 to 3.19.0.", ""].join("\n");
		const messages = ChangesetLinter.validateContent(md);
		expect(messages.some((m) => m.rule.includes("dependency-table-format"))).toBe(true);
	});

	it("accepts a well-formed Dependencies table", () => {
		const md = [
			"## Dependencies",
			"",
			"| Dependency | Type | Action | From | To |",
			"| --- | --- | --- | --- | --- |",
			"| effect | dependency | updated | 3.18.0 | 3.19.0 |",
			"",
		].join("\n");
		const messages = ChangesetLinter.validateContent(md);
		expect(messages.filter((m) => m.rule.includes("dependency-table-format"))).toHaveLength(0);
	});
});

describe("ChangesetLinter runs the kit's front matter rules", () => {
	it("reports a file with no front matter (CF001)", () => {
		const messages = ChangesetLinter.validateContent("## Features\n\n- Added login\n");
		expect(messages.map((m) => [m.rule, m.line])).toEqual([["changeset-front-matter", 1]]);
	});

	it("reports an invalid release type on its own line (CF003)", () => {
		const messages = ChangesetLinter.validateContent('---\n"@x/y": minro\n---\n\n## Features\n\n- Added login\n');
		expect(messages).toHaveLength(1);
		expect(messages[0]).toMatchObject({ rule: "changeset-release-type", line: 2 });
		expect(messages[0].message).toContain('"minro" is not a release type');
	});

	it("accepts an empty changeset, as changeset add --empty writes it", () => {
		expect(ChangesetLinter.validateContent("---\n---\n")).toEqual([]);
	});

	it("does not check package names against the workspace without packages", () => {
		expect(ChangesetLinter.validateContent('---\n"@x/nope": patch\n---\n\n## Bug Fixes\n\n- Fixed it\n')).toEqual([]);
	});

	it("reports a package outside the workspace when packages are given (CF004)", () => {
		const content = '---\n"@x/y": patch\n"@x/nope": patch\n---\n\n## Bug Fixes\n\n- Fixed it\n';
		const messages = ChangesetLinter.validateContent(content, "a.md", { packages: ["@x/y"] });
		expect(messages).toHaveLength(1);
		expect(messages[0]).toMatchObject({ file: "a.md", rule: "changeset-known-package", line: 3 });
		expect(messages[0].message).toContain("@x/nope is not a package of this workspace");
	});

	// The verdicts below are `@changesets/parse` 1.1.0's, which the kit's
	// reader and CF rules follow since `@effected/changesets` 0.10.0.
	const BODY = "\n\n## Bug Fixes\n\n- Fixed it\n";

	it("refuses a front matter block that is a scalar", () => {
		const messages = ChangesetLinter.validateContent(`---\nfalse\n---${BODY}`);
		expect(messages.map((m) => [m.rule, m.line])).toEqual([["changeset-front-matter", 1]]);
		expect(messages[0].message).toContain("must be a mapping of package names to release types");
	});

	it("reads a _ mapping as metadata, never as a package outside the workspace", () => {
		const content = `---\n"@x/y": patch\n_:\n  pr: 12\n---${BODY}`;
		expect(ChangesetLinter.validateContent(content, "a.md", { packages: ["@x/y"] })).toEqual([]);
	});

	it("refuses a _ key that is not a mapping, on its own line", () => {
		const messages = ChangesetLinter.validateContent(`---\n"@x/y": patch\n_: 3\n---${BODY}`);
		expect(messages.map((m) => [m.rule, m.line])).toEqual([["changeset-front-matter", 3]]);
		expect(messages[0].message).toContain('"_" metadata block must be a mapping');
	});

	it("refuses a package name longer than 214 characters", () => {
		const messages = ChangesetLinter.validateContent(`---\n"${"x".repeat(215)}": patch\n---${BODY}`);
		expect(messages.map((m) => [m.rule, m.line])).toEqual([["changeset-package-name", 2]]);
		expect(messages[0].message).toContain("can't exceed 214 characters");
	});

	it("accepts a 214-character package name", () => {
		expect(ChangesetLinter.validateContent(`---\n"${"x".repeat(214)}": patch\n---${BODY}`)).toEqual([]);
	});

	describe("validate with packages", () => {
		let dir: string;

		beforeEach(() => {
			dir = mkdtempSync(join(tmpdir(), "linter-packages-"));
		});

		afterEach(() => {
			rmSync(dir, { recursive: true, force: true });
		});

		it("checks every file against the same package list, even from a one-shot iterable", () => {
			for (const name of ["a.md", "b.md"]) {
				writeFileSync(join(dir, name), '---\n"@x/nope": patch\n---\n\n## Bug Fixes\n\n- Fixed it\n');
			}
			function* names() {
				yield "@x/y";
			}
			const messages = ChangesetLinter.validate(dir, { packages: names() });
			expect(messages.map((m) => m.rule)).toEqual(["changeset-known-package", "changeset-known-package"]);
		});
	});
});

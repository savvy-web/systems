import { ChangelogInfo } from "@effected/github";
import { describe, expect, it, vi } from "vitest";

import { Changelog } from "../../src/changesets/api/changelog.js";

const { getReleaseLine, getDependencyReleaseLine, makeChangelogFunctions } = vi.hoisted(() => {
	const getReleaseLine = vi.fn().mockResolvedValue("- Mock release line\n");
	const getDependencyReleaseLine = vi.fn().mockResolvedValue("- Mock dep line\n");
	const makeChangelogFunctions = vi.fn(() => ({ getReleaseLine, getDependencyReleaseLine }));
	return { getReleaseLine, getDependencyReleaseLine, makeChangelogFunctions };
});

vi.mock("../../src/changesets/changelog/index.js", () => ({
	makeChangelogFunctions,
}));

const changeset = {
	id: "test-changeset",
	summary: "Added feature",
	releases: [{ name: "@savvy-web/changesets", type: "minor" as const }],
	commit: "abc1234",
};

describe("Changelog", () => {
	it("formatReleaseLine delegates to getReleaseLine", async () => {
		const result = await Changelog.formatReleaseLine(changeset, "minor", { repo: "owner/repo" });

		expect(result).toBe("- Mock release line\n");
		expect(getReleaseLine).toHaveBeenCalledWith(changeset, "minor", { repo: "owner/repo" });
	});

	it("formatDependencyReleaseLine delegates to getDependencyReleaseLine", async () => {
		const result = await Changelog.formatDependencyReleaseLine([], [], { repo: "owner/repo" });

		expect(result).toBe("- Mock dep line\n");
		expect(getDependencyReleaseLine).toHaveBeenCalledWith([], [], { repo: "owner/repo" });
	});

	it("omitting the functions options builds once with none (stderr, no attribution), shared by both statics", async () => {
		vi.resetModules();
		const { Changelog: Fresh } = await import("../../src/changesets/api/changelog.js");
		makeChangelogFunctions.mockClear();
		await Fresh.formatReleaseLine(changeset, "minor", { repo: "owner/repo" });
		await Fresh.formatReleaseLine(changeset, "minor", { repo: "owner/repo" });
		await Fresh.formatDependencyReleaseLine([], [], { repo: "owner/repo" });
		expect(makeChangelogFunctions).toHaveBeenCalledTimes(1);
		expect(makeChangelogFunctions).toHaveBeenCalledWith({});
	});

	it("builds once per changelogInfo layer and logMode, and routes both into makeChangelogFunctions", async () => {
		vi.resetModules();
		const { Changelog: Fresh } = await import("../../src/changesets/api/changelog.js");
		makeChangelogFunctions.mockClear();
		const changelogInfo = ChangelogInfo.layerTest();
		const other = ChangelogInfo.layerTest();
		await Fresh.formatReleaseLine(changeset, "minor", { repo: "owner/repo" }, { logMode: "github", changelogInfo });
		await Fresh.formatDependencyReleaseLine([], [], { repo: "owner/repo" }, { logMode: "github", changelogInfo });
		await Fresh.formatReleaseLine(changeset, "minor", { repo: "owner/repo" }, { logMode: "silent", changelogInfo });
		await Fresh.formatReleaseLine(
			changeset,
			"minor",
			{ repo: "owner/repo" },
			{ logMode: "github", changelogInfo: other },
		);
		await Fresh.formatDependencyReleaseLine([], [], { repo: "owner/repo" }, { logMode: "silent" });
		expect(makeChangelogFunctions.mock.calls).toEqual([
			[{ logMode: "github", changelogInfo }],
			[{ logMode: "silent", changelogInfo }],
			[{ logMode: "github", changelogInfo: other }],
			[{ logMode: "silent" }],
		]);
	});
});

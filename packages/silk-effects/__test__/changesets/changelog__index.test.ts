import { ChangelogInfo, CommitChangelogInfo, InvalidChangelogRefError } from "@effected/github";
import { Effect, Layer, Option } from "effect";
import { describe, expect, it, vi } from "vitest";

import { Changelog } from "../../src/changesets/api/changelog.js";
import {
	ATTRIBUTION_OFF_WARNING,
	changelogInfoFromEnv,
	makeChangelogFunctions,
} from "../../src/changesets/changelog/index.js";

// The kit's ChangelogInfo double stands in for the GitHub API, so no network
// is touched. A build without `changelogInfo` has no client at all: every
// lookup fails typed, which is the warning path the log-mode tests observe.
const resolving = ChangelogInfo.layerTest({
	commit: () =>
		Effect.succeed(
			Option.some(
				CommitChangelogInfo.make({
					user: Option.some("testuser"),
					pull: Option.some(99),
					links: {
						commit: "[`abc1234`](https://github.com/owner/repo/commit/abc1234567890)",
						pull: Option.some("[#99](https://github.com/owner/repo/pull/99)"),
						user: Option.some("[@testuser](https://github.com/testuser)"),
					},
				}),
			),
		),
});
const withGitHub = makeChangelogFunctions({ changelogInfo: resolving });
// The no-attribution build, silent so the boundary tests below print nothing.
const changelogFunctions = makeChangelogFunctions({ logMode: "silent" });

const OPTIONS = { repo: "owner/repo" };

describe("changelog/index (export boundary)", () => {
	it("exports getReleaseLine as an async function", () => {
		expect(typeof changelogFunctions.getReleaseLine).toBe("function");
	});

	it("exports getDependencyReleaseLine as an async function", () => {
		expect(typeof changelogFunctions.getDependencyReleaseLine).toBe("function");
	});

	it("getReleaseLine returns a formatted string", async () => {
		const result = await withGitHub.getReleaseLine(
			{
				id: "test-1",
				summary: "feat: add new feature",
				releases: [{ name: "test-pkg", type: "minor" }],
				commit: "abc1234567890",
			},
			"minor",
			OPTIONS,
		);
		expect(typeof result).toBe("string");
		expect(result).toContain("add new feature");
		// attribution comes from the supplied ChangelogInfo
		expect(result).toContain("[#99](https://github.com/owner/repo/pull/99)");
	});

	it("getDependencyReleaseLine returns a formatted string", async () => {
		const result = await withGitHub.getDependencyReleaseLine(
			[
				{
					id: "dep-1",
					summary: "bump deps",
					releases: [],
					commit: "abc1234567890",
				},
			],
			[
				{
					name: "some-dep",
					type: "patch",
					oldVersion: "1.0.0",
					newVersion: "1.0.1",
					changesets: [],
					packageJson: { name: "some-dep", version: "1.0.1" },
					dir: "/packages/some-dep",
				},
			],
			OPTIONS,
		);
		expect(typeof result).toBe("string");
		expect(result).toContain("some-dep");
	});

	it("getDependencyReleaseLine returns empty for no deps", async () => {
		const result = await changelogFunctions.getDependencyReleaseLine([], [], OPTIONS);
		expect(result).toBe("");
	});

	it("getReleaseLine rejects with null options", async () => {
		await expect(
			changelogFunctions.getReleaseLine(
				{
					id: "null-opts",
					summary: "test",
					releases: [{ name: "test-pkg", type: "patch" }],
				},
				"patch",
				null,
			),
		).rejects.toThrow();
	});

	it("getReleaseLine rejects with invalid repo format", async () => {
		await expect(
			changelogFunctions.getReleaseLine(
				{
					id: "bad-repo",
					summary: "test",
					releases: [{ name: "test-pkg", type: "patch" }],
					commit: "abc1234567890",
				},
				"patch",
				{ repo: "invalid-format" },
			),
		).rejects.toThrow();
	});

	it("getDependencyReleaseLine rejects with null options", async () => {
		await expect(
			changelogFunctions.getDependencyReleaseLine(
				[{ id: "dep-null", summary: "bump", releases: [], commit: "abc1234567890" }],
				[
					{
						name: "dep",
						type: "patch",
						oldVersion: "1.0.0",
						newVersion: "1.0.1",
						changesets: [],
						packageJson: { name: "dep", version: "1.0.1" },
						dir: "/packages/dep",
					},
				],
				null,
			),
		).rejects.toThrow();
	});

	describe("makeChangelogFunctions", () => {
		it("builds an independent ChangelogFunctions object each call", () => {
			const a = makeChangelogFunctions();
			const b = makeChangelogFunctions({ logMode: "silent" });
			expect(a).not.toBe(b);
			expect(typeof b.getReleaseLine).toBe("function");
			expect(typeof b.getDependencyReleaseLine).toBe("function");
		});

		it("a build with no changelogInfo warns once, naming the cause, however many lookups it makes", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			try {
				const fns = makeChangelogFunctions();
				const lines = await Promise.all(
					["abc1234567890", "def4567890123", "0123456789abc"].map((commit, i) =>
						fns.getReleaseLine(
							{ id: `c${i}`, summary: `feat: change ${i}`, releases: [{ name: "test-pkg", type: "minor" }], commit },
							"minor",
							OPTIONS,
						),
					),
				);
				expect(lines[2]).toContain("change 2");
				// no attribution rendered
				expect(lines.join("")).not.toContain("/pull/");
				expect(warn).toHaveBeenCalledTimes(1);
				expect(warn.mock.calls[0]).toEqual([ATTRIBUTION_OFF_WARNING]);
				expect(ATTRIBUTION_OFF_WARNING).toMatch(/changelogInfo/);
			} finally {
				warn.mockRestore();
			}
		});

		it("the Changelog statics warn once across calls, not once per formatted line", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			try {
				for (const commit of ["abc1234567890", "def4567890123", "0123456789abc"]) {
					await Changelog.formatReleaseLine(
						{ id: commit, summary: "feat: via statics", releases: [{ name: "test-pkg", type: "minor" }], commit },
						"minor",
						OPTIONS,
						{ logMode: "github" },
					);
				}
				expect(warn).toHaveBeenCalledTimes(1);
				expect(warn.mock.calls[0]?.[0]).toBe(`::warning::${ATTRIBUTION_OFF_WARNING}`);
			} finally {
				warn.mockRestore();
			}
		});

		it("a build with no changelogInfo does not warn when it never looks a commit up", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			try {
				await makeChangelogFunctions().getReleaseLine(
					{ id: "no-commit", summary: "fix: no commit", releases: [{ name: "test-pkg", type: "patch" }] },
					"patch",
					OPTIONS,
				);
				expect(warn).not.toHaveBeenCalled();
			} finally {
				warn.mockRestore();
			}
		});

		it("a failed lookup on a configured build still warns per commit", async () => {
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			try {
				const failing = ChangelogInfo.layerTest({
					commit: (sha) => Effect.fail(new InvalidChangelogRefError({ ref: "commit", input: sha })),
				});
				const fns = makeChangelogFunctions({ changelogInfo: failing });
				for (const commit of ["abc1234567890", "def4567890123"]) {
					const line = await fns.getReleaseLine(
						{ id: commit, summary: "fix: lookup fails", releases: [{ name: "test-pkg", type: "patch" }], commit },
						"patch",
						OPTIONS,
					);
					expect(line).toContain("lookup fails");
				}
				expect(warn).toHaveBeenCalledTimes(2);
				expect(warn.mock.calls.map((call) => call[0])).toEqual([
					"Could not fetch GitHub info for commit:",
					"Could not fetch GitHub info for commit:",
				]);
			} finally {
				warn.mockRestore();
			}
		});

		it("provides the requested log mode to the program", async () => {
			// The attribution-off warning is the one path an unconfigured build warns on: it must be
			// discarded in silent mode and annotated in github mode.
			const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
			try {
				await makeChangelogFunctions({ logMode: "silent" }).getReleaseLine(
					{
						id: "silent",
						summary: "fix: silent",
						releases: [{ name: "test-pkg", type: "patch" }],
						commit: "abc1234567890",
					},
					"patch",
					OPTIONS,
				);
				expect(warn).not.toHaveBeenCalled();

				await makeChangelogFunctions({ logMode: "github" }).getReleaseLine(
					{
						id: "github",
						summary: "fix: github",
						releases: [{ name: "test-pkg", type: "patch" }],
						commit: "abc1234567890",
					},
					"patch",
					OPTIONS,
				);
				expect(warn).toHaveBeenCalledTimes(1);
				expect(warn.mock.calls[0]?.[0]).toBe(`::warning::${ATTRIBUTION_OFF_WARNING}`);
			} finally {
				warn.mockRestore();
			}
		});
	});

	describe("changelogInfoFromEnv", () => {
		it("returns undefined when GITHUB_TOKEN is unset or empty", () => {
			expect(changelogInfoFromEnv({})).toBeUndefined();
			expect(changelogInfoFromEnv({ GITHUB_TOKEN: "" })).toBeUndefined();
		});

		it("returns a ChangelogInfo layer when GITHUB_TOKEN is set, with or without a server", () => {
			expect(Layer.isLayer(changelogInfoFromEnv({ GITHUB_TOKEN: "ghp_x" }))).toBe(true);
			expect(
				Layer.isLayer(
					changelogInfoFromEnv(
						{ GITHUB_TOKEN: "ghp_x", GITHUB_GRAPHQL_URL: "https://ghe.example/api/graphql" },
						{ userAgent: "test" },
					),
				),
			).toBe(true);
			expect(
				Layer.isLayer(changelogInfoFromEnv({ GITHUB_TOKEN: "ghp_x", GITHUB_API_URL: "https://ghe.example/api/v3" })),
			).toBe(true);
		});

		it("builds a layer that provides ChangelogInfo without touching the network", async () => {
			const layer = changelogInfoFromEnv({ GITHUB_TOKEN: "ghp_x" });
			if (layer === undefined) throw new Error("expected a layer");
			const info = await Effect.runPromise(Effect.provide(Effect.service(ChangelogInfo), layer));
			expect(typeof info.commit).toBe("function");
		});
	});
});

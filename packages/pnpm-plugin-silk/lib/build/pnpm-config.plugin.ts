import { PnpmConfigPlugin } from "rolldown-pnpm-config";

// Holds the catalog literal at its PnpmConfigPlugin(...) call, which the upgrade CLI walks statically.
// The annotation names the return type, which inference would have to reach through rolldown, not a dependency here.
const plugin: ReturnType<typeof PnpmConfigPlugin> = PnpmConfigPlugin({
	name: "@savvy-web/pnpm-plugin-silk",
	catalogs: {
		docs: {
			packages: {
				"@rspress/core": {
					range: "^2.1.5",
					peer: "^2.1.0",
					strategy: "lock-minor",
				},
				"@rspress/plugin-sitemap": {
					range: "^2.1.5",
					peer: "^2.1.5",
					strategy: "lock",
				},
				"rspress-plugin-mermaid": {
					range: "^2.0.0",
					peer: "^2.0.0",
					strategy: "lock",
				},
				vite: {
					range: "^8.4.0",
					peer: "^8.4.0",
					strategy: "lock-minor",
				},
				vitepress: {
					range: "^2.0.0-alpha.21",
					peer: "^2.0.0-alpha.21",
					strategy: "lock",
				},
			},
		},
		lint: {
			packages: {
				"@biomejs/biome": {
					range: "2.6.9",
					peer: "2.6.9",
					strategy: "lock",
				},
				"@changesets/cli": {
					range: "^3.1.0",
					peer: "^3.1.0",
					strategy: "lock",
				},
				"@commitlint/cli": {
					range: "^21.2.4",
					peer: "^21.2.4",
					strategy: "lock",
				},
				"@commitlint/config-conventional": {
					range: "^21.2.4",
					peer: "^21.2.4",
					strategy: "lock",
				},
				husky: {
					range: "^9.1.7",
					peer: "^9.1.7",
					strategy: "lock",
				},
				"lint-staged": {
					range: "^17.6.2",
					peer: "^17.6.2",
					strategy: "lock",
				},
				"markdownlint-cli2": {
					range: "^0.24.2",
					peer: "^0.24.2",
					strategy: "lock",
				},
				"markdownlint-cli2-formatter-codequality": {
					range: "^0.0.8",
					peer: "^0.0.8",
					strategy: "lock",
				},
				turbo: {
					range: "^2.11.13",
					peer: "^2.11.13",
					strategy: "lock",
				},
			},
		},
	},
	minimumReleaseAge: 1440,
	minimumReleaseAgeExclude: [
		"@oxc-parser/*",
		"@savvy-web/*",
		"@okfit/*",
		"@pluginfinity/*",
		"@pnpm/*",
		"@tsdoctor/*",
		"@vitest/*",
		"@vitest-agent/*",
		"@yarnpkg/*",
		"oxc-parser",
		"pluginfinity",
		"pnpm",
		"reposets",
		"rolldown-pnpm-config",
		"rspress-plugin-api-extractor",
		"runtime-resolver",
		"std-osc8",
		"vitepress-plugin-api-extractor",
		"vitest",
		"vitest-bats",
		"yarn",
	],
	local: {
		minimumReleaseAgeExclude: {
			value: ["@effected/pnpm-plugin-effected"],
			strategy: "merge",
		},
		peerDependencyRules: {
			allowedVersions: {
				"@typescript/vfs>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
				"@commitlint/load>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
				"@shikijs/twoslash>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
				"tsdown>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
				"twoslash-vue>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
				"twoslash>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
				"cosmiconfig>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
				"vue>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
			},
			ignoreMissing: [
				"typescript",
				"@types/node",
				"@changesets/cli",
				"@commitlint/cli",
				"@commitlint/config-conventional",
				"@types/bun",
				"@vitest/coverage-istanbul",
				"@vitest/coverage-v8",
				"husky",
				"@vitest/expect",
				"lint-staged",
				"markdownlint-cli2",
				"markdownlint-cli2-formatter-codequality",
				"tsx",
				"turbo",
				"vite",
				"vitest",
			],
		},
	},
	publicHoistPattern: {
		excludeByRepo: {
			// @savvy-web/cli and @savvy-web/mcp are gone from `value` below (silk
			// now owns the `savvy`/`savvy-mcp` bins itself as shims, systems#631),
			// so there is nothing left to exclude for either of them here.
			// @savvy-web/changelog stays excluded HERE: the hub declares it as a root
			// devDependency (a workspace link the changesets engine resolves by id from
			// the root); a public hoist would shadow that link with a second copy.
			"savvy-web-systems": ["@savvy-web/changelog"],
		},
		value: [
			"@changesets/cli",
			"@commitlint/cli",
			"@commitlint/config-conventional",
			"@commitlint/cz-commitlint",
			// Resolved BY ID, not a bin: the changesets engine looks up the
			// changelog id named in .changeset/config.json from the consumer
			// root, so it must be reachable there — unlike cli/mcp (removed;
			// silk now carries their bins itself), this is a resolution need.
			"@savvy-web/changelog",
			"@types/bun",
			"@vitest/coverage-istanbul",
			"@vitest/coverage-v8",
			"husky",
			"lint-staged",
			"markdownlint-cli2",
			"markdownlint-cli2-formatter-codequality",
			"turbo",
			"vitest",
		],
	},
	allowBuilds: {
		"@parcel/watcher": true,
		"better-sqlite3": true,
		"core-js": true,
		esbuild: true,
		"msgpackr-extract": true,
	},
	allowedDeprecatedVersions: {
		glob: "*",
		inflight: "*",
		"prebuild-install": "*",
		"@types/acorn": "*",
		"git-raw-commits": "*",
		"node-domexception": "*",
	},
	strictDepBuilds: true,
	blockExoticSubdeps: true,
	peerDependencyRules: {
		allowedVersions: {
			"@typescript/vfs>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
			"@commitlint/load>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
			"@shikijs/twoslash>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
			"tsdown>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
			"twoslash-vue>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
			"twoslash>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
			"cosmiconfig>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
			"vue>typescript": "^5.5.0 || ^6.0.0 || ^7.0.0 || ^7.1.0-beta",
		},
	},
});

export default plugin;

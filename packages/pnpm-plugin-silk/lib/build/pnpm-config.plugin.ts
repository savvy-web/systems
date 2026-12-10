import { PnpmConfigPlugin } from "rolldown-pnpm-config";

// Holds the catalog literal at its PnpmConfigPlugin(...) call, which the upgrade CLI walks statically.
// The annotation names the return type, which inference would have to reach through rolldown, not a dependency here.
const plugin: ReturnType<typeof PnpmConfigPlugin> = PnpmConfigPlugin({
	name: "@savvy-web/pnpm-plugin-silk",
	catalogs: {
		/**
		 * The family catalog: every publishable `@savvy-web/*` package of this repository at its
		 * next release version, consumed as `catalog:silk` (dependencies) and `catalog:silk:peers`
		 * (peers). The root `pnpm catalog:sync` keeps it current; never edit a version by hand.
		 *
		 * `@savvy-web/pnpm-plugin-silk` is deliberately ABSENT and must stay absent. It is the
		 * package this catalog ships inside: catalogue it, and every catalog rewrite bumps the
		 * plugin, which invalidates the catalog, which writes another changeset — an infinite
		 * release loop. The omission is the termination condition, not an oversight.
		 */
		silk: {
			packages: {
				"@savvy-web/changelog": {
					dependency: "^1.0.52",
					peer: { value: "^1.0.0", strategy: "lock-minor" },
					source: "workspace",
				},
				"@savvy-web/cli": {
					dependency: "^3.9.14",
					peer: { value: "^3.9.0", strategy: "lock-minor" },
					source: "workspace",
				},
				"@savvy-web/mcp": {
					dependency: "^3.7.8",
					peer: { value: "^3.7.0", strategy: "lock-minor" },
					source: "workspace",
				},
				"@savvy-web/silk": {
					dependency: "^5.1.22",
					peer: { value: "^5.1.0", strategy: "lock-minor" },
					source: "workspace",
				},
				"@savvy-web/silk-core": {
					dependency: "^0.7.5",
					peer: { value: "^0.7.0", strategy: "lock-minor" },
					source: "workspace",
				},
				"@savvy-web/silk-effects": {
					dependency: "^15.0.5",
					peer: { value: "^15.0.0", strategy: "lock-minor" },
					source: "workspace",
				},
				"@savvy-web/templates": {
					dependency: "^2.0.13",
					peer: { value: "^2.0.0", strategy: "lock-minor" },
					source: "workspace",
				},
			},
		},
		lint: {
			packages: {
				"@biomejs/biome": {
					dependency: "2.6.9",
					peer: { value: "2.6.9", strategy: "lock" },
				},
				"@changesets/cli": {
					dependency: "^3.1.0",
					peer: { value: "^3.1.0", strategy: "lock" },
				},
				"@commitlint/cli": {
					dependency: "^21.3.0",
					peer: { value: "^21.3.0", strategy: "lock" },
				},
				"@commitlint/config-conventional": {
					dependency: "^21.3.0",
					peer: { value: "^21.3.0", strategy: "lock" },
				},
				husky: {
					dependency: "^9.1.7",
					peer: { value: "^9.1.7", strategy: "lock" },
				},
				"lint-staged": {
					dependency: "^17.6.3",
					peer: { value: "^17.6.3", strategy: "lock" },
				},
				"markdownlint-cli2": {
					dependency: "^0.24.2",
					peer: { value: "^0.24.2", strategy: "lock" },
				},
				"markdownlint-cli2-formatter-codequality": {
					dependency: "^0.0.8",
					peer: { value: "^0.0.8", strategy: "lock" },
				},
				turbo: {
					dependency: "^2.11.13",
					peer: { value: "^2.11.13", strategy: "lock" },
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
	// What `rolldown-pnpm-config sync` owns: the `silk` catalog, kept at every publishable
	// `@savvy-web/*` package's next release version. The plugin package itself is always left out,
	// which is what lets the release loop terminate; `@savvy-web/ai-plugins` has no
	// `publishConfig.access` and so is never a member. No breaking-floor pass: the family pins its
	// siblings with `workspace:*`. `--local` compares the remaining served catalogs (`lint`,
	// `lint:peers`) with the root pnpm-workspace.yaml.
	sync: {
		catalog: "silk",
		members: { scope: "@savvy-web/*" },
		commit: { scope: "pnpm-plugin-silk" },
	},
	local: {
		minimumReleaseAgeExclude: {
			value: ["@effected/pnpm-plugin-effected", "@vitest-agent/pnpm-plugin-vitest-agent"],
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
				"@changesets/cli",
				"@commitlint/cli",
				"@commitlint/config-conventional",
				"husky",
				"lint-staged",
				"markdownlint-cli2",
				"markdownlint-cli2-formatter-codequality",
				"tsx",
				"turbo",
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
			"husky",
			"lint-staged",
			"markdownlint-cli2",
			"markdownlint-cli2-formatter-codequality",
			"turbo",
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

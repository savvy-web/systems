import type { GitmodulesEntry } from "@effected/git";
import { Git, Gitmodules } from "@effected/git";
import { Context, Effect, FileSystem, Layer, Option, Path, Result } from "effect";
import { REPOS_DIR } from "../constants.js";
import type { ReposConfigError } from "../errors.js";
import { GitSubmoduleError } from "../errors.js";
import { RepoDrift, ReposDriftReport } from "../schemas/drift.js";
import { ReposConfigStore } from "./config-store.js";
import { resolveModuleDir, resolveSuperprojectGitDir } from "./lockdown.js";

/**
 * Extracts the submodule NAME from a `submodule.<name>.<property>` config key.
 *
 * @remarks
 * A submodule's name is routinely a PATH (`git submodule add` derives the
 * section name from the path), so the name itself contains dots — which means
 * the key cannot be split on `.` and read positionally. Strip the fixed
 * `submodule.` prefix and the final `.<property>` segment instead; everything
 * between is the name, dots and all. Returns `undefined` for any key that is
 * not a `submodule.*.*` key.
 *
 * Shared with `ReposManager.deregister`, which must attribute config keys to
 * a registration name the exact same way this check does — two parsers here
 * would let the report and the remedy disagree about what a section is named.
 *
 * @internal
 */
export const submoduleNameFromKey = (key: string): string | undefined => {
	if (!key.startsWith("submodule.")) {
		return undefined;
	}
	const rest = key.slice("submodule.".length);
	const lastDot = rest.lastIndexOf(".");
	return lastDot <= 0 ? undefined : rest.slice(0, lastDot);
};

/**
 * Whether a repo-relative path (or submodule section name) lies inside the
 * vendored-repos root (`.repos/`): strictly beneath it, with no empty, `.` or
 * `..` segment that could climb back out (`.repos/../bundles/shared` is NOT
 * vendored).
 *
 * @remarks
 * The one scope test for "is this submodule ours?". A `.gitmodules` section
 * outside `.repos/` belongs to something else (okfit mounts a knowledge repo
 * at `bundles/shared`, a host repo may carry its own submodules): it is never
 * drift, never listed in `.repos/config.json`, and never touched by a
 * `ReposManager` action. The root is the fixed {@link REPOS_DIR} — the
 * manifest has no configurable root.
 *
 * Shared by `ReposDrift.check` and `ReposManager.deregister` so the report
 * and the refusal agree on what is out of scope.
 *
 * @internal
 */
export const isVendoredPath = (relPath: string): boolean => {
	if (!relPath.startsWith(`${REPOS_DIR}/`)) {
		return false;
	}
	return relPath
		.slice(REPOS_DIR.length + 1)
		.split("/")
		.every((segment) => segment !== "" && segment !== "." && segment !== "..");
};

/**
 * One manifest entry's `.gitmodules` section, and whether it was paired by
 * the section's `path` field (a diverged, re-slugged section name) rather than
 * by its canonical name.
 *
 * @internal
 */
export interface PairedSection {
	readonly section: GitmodulesEntry;
	readonly viaPath: boolean;
}

/**
 * Pairs each manifest entry with at most one `.gitmodules` section, keyed by
 * manifest entry name. Sections absent from the result's values are orphans.
 *
 * @remarks
 * Pairing is arbitrated in TWO PASSES over every manifest entry, not one entry
 * at a time — entry order used to decide the outcome: with a section named
 * ".repos/A" whose `path` field reads ".repos/B", pairing B first stole that
 * section via the path fallback, leaving A's own correctly-named section
 * unclaimed. Pass 1 claims every exact-NAME match (`git submodule add` derives
 * a section's name from its path, so the canonical name is the repo path);
 * pass 2 lets each still-unpaired entry fall back to the first unclaimed
 * section whose `path` matches, in `.gitmodules` order. A section is claimed
 * at most once, so when two sections share an entry's path only the first
 * pairs and the other stays an orphan.
 *
 * Shared by `ReposDrift.check` and `ReposManager.deregister`: the report and
 * the refusal must agree on which section an entry owns, or the refusal names
 * a remedy for a section the report calls an orphan.
 *
 * @internal
 */
export const pairManifestSections = (
	manifestNames: ReadonlyArray<string>,
	sections: ReadonlyArray<GitmodulesEntry>,
): ReadonlyMap<string, PairedSection> => {
	const claimed = new Set<string>();
	const paired = new Map<string, PairedSection>();
	for (const name of manifestNames) {
		const expectedPath = `${REPOS_DIR}/${name}`;
		const nameMatch = sections.find((candidate) => candidate.name === expectedPath && !claimed.has(candidate.name));
		if (nameMatch) {
			claimed.add(nameMatch.name);
			paired.set(name, { section: nameMatch, viaPath: false });
		}
	}
	for (const name of manifestNames) {
		if (paired.has(name)) {
			continue;
		}
		const expectedPath = `${REPOS_DIR}/${name}`;
		const pathMatch = sections.find((candidate) => candidate.path === expectedPath && !claimed.has(candidate.name));
		if (pathMatch) {
			claimed.add(pathMatch.name);
			paired.set(name, { section: pathMatch, viaPath: true });
		}
	}
	return paired;
};

/**
 * The {@link ReposDrift} service shape.
 * @public
 */
export interface ReposDriftShape {
	readonly check: (root: string) => Effect.Effect<ReposDriftReport, ReposConfigError | GitSubmoduleError>;
}

/**
 * Reconciles the five authorities a vendored repo's state is spread across —
 * the manifest, `.gitmodules`, the worktree, `git submodule status`, and the
 * superproject's LOCAL git config — and reports every disagreement found,
 * including one level down into a vendored repo's own submodules. Read-only:
 * no staging, no lockdown interaction, so it runs unmodified against a locked
 * (`ReposLockdown`) tree.
 *
 * @remarks
 * The local config is the fifth authority because the other four can all
 * agree while a checkout is still REGISTERED under a pre-canonicalization
 * section name — a state that reads clean here while `git submodule status`
 * reports a perfectly healthy checkout as uninitialized.
 * @public
 */
export class ReposDrift extends Context.Service<ReposDrift, ReposDriftShape>()("@savvy-web/silk-effects/ReposDrift") {
	/**
	 * Production implementation of {@link ReposDrift}.
	 * @public
	 */
	static readonly layer: Layer.Layer<ReposDrift, never, ReposConfigStore | Git | FileSystem.FileSystem | Path.Path> =
		Layer.effect(
			this,
			Effect.gen(function* () {
				const configStore = yield* ReposConfigStore;
				const fs = yield* FileSystem.FileSystem;
				const path = yield* Path.Path;
				const git = yield* Git;

				/** Map any typed `@effected/git` failure onto this module's `GitSubmoduleError`. */
				const asSubmoduleError =
					(command: string, cwd: string) =>
					(error: { readonly message: string }): GitSubmoduleError =>
						new GitSubmoduleError({ command, cwd, reason: error.message });

				const isPresent = (repoPath: string) =>
					fs.readDirectory(repoPath).pipe(
						Effect.map((files) => files.length > 0),
						Effect.orElseSucceed(() => false),
					);

				/**
				 * Reconciles the superproject's LOCAL git config for every manifest
				 * entry. Extracted from `check`'s main path so it also runs when
				 * `.gitmodules` is ABSENT: that early return short-circuits the whole
				 * reconciliation, so a repo with no `.gitmodules` but a stale
				 * `submodule.<name>.*` section reported clean while `git submodule
				 * status` still listed the phantom entry.
				 */
				const localRegistrationDrifts = (
					root: string,
					manifestEntries: ReadonlyArray<readonly [string, unknown]>,
					sections: {
						/** `.gitmodules` sections no manifest entry claims — exactly the ones reported `orphanGitmodulesEntry`. */
						readonly orphans: ReadonlySet<string>;
						/** Sections a manifest entry claims by PATH under a diverged name, keyed section name → manifest entry name. */
						readonly claimedByPath: ReadonlyMap<string, string>;
					},
				) =>
					Effect.gen(function* () {
						const found: RepoDrift[] = [];
						// --- Fifth authority: the superproject's LOCAL git config ------
						// `.git/config`'s `submodule.<name>.*` registration is written
						// only by `submodule add`/`submodule init`, is unversioned, and
						// is keyed by section NAME. Nothing above reads it, so after a
						// section canonicalization the manifest, `.gitmodules`, the index
						// and the worktree can all agree — a clean report — while this
						// checkout is still registered under the OLD name. `git
						// submodule status` then reads a perfectly healthy entry as
						// uninitialized.
						//
						// The module GITDIR is the precise link between the two names:
						// git names `.git/modules/<dir>` after the registration name in
						// force when the submodule was created, and never renames it
						// afterwards. So the gitdir's own path, relative to
						// `.git/modules`, IS the name this checkout is really registered
						// under — no guessing required.
						//
						// That "never renames it" is also why the remedy below is a
						// RE-VENDOR and not `git submodule sync` + `init`. Those two
						// rewrite config (urls, `active`) and would leave the gitdir
						// directory named exactly as it is, so this check would fail
						// identically on the next run — the report would name a fix that
						// provably cannot clear it, and `status --drift` would exit 1
						// forever. The two branches in this section have genuinely
						// different remedies precisely because they are keyed on
						// different things: this one on the gitdir PATH, the orphan one
						// below on a config SECTION.
						const configEntries = yield* git
							.configList(root, { scope: "local" })
							.pipe(Effect.mapError(asSubmoduleError("git config --local --list", root)));
						const registeredNames = new Set(
							configEntries
								.map((configEntry) => submoduleNameFromKey(configEntry.key))
								.filter((registeredName): registeredName is string => registeredName !== undefined),
						);

						const modulesRoot = path.join(yield* resolveSuperprojectGitDir(fs, path, root), "modules");
						const canonicalNames = new Set(manifestEntries.map(([name]) => `${REPOS_DIR}/${name}`));
						const explained = new Set<string>();

						for (const [name] of manifestEntries) {
							const expectedPath = `${REPOS_DIR}/${name}`;
							const moduleDir = yield* resolveModuleDir(fs, path, root, name);
							const relativeToModules = path.relative(modulesRoot, moduleDir);
							// Not under `.git/modules` at all (a plain, non-submodule
							// checkout, or a `gitdir:` pointer that resolved elsewhere) —
							// there is no registration name to compare against.
							if (
								relativeToModules.startsWith("..") ||
								path.isAbsolute(relativeToModules) ||
								relativeToModules === ""
							) {
								continue;
							}
							if (relativeToModules === expectedPath) {
								continue;
							}
							explained.add(relativeToModules);
							found.push(
								RepoDrift.make({
									name,
									kind: "localRegistrationDivergence",
									detail: `manifest entry "${name}" is canonically "${expectedPath}" but this checkout's module gitdir is registered as "${relativeToModules}"${
										registeredNames.has(relativeToModules)
											? ` (local git config still carries submodule.${relativeToModules}.*)`
											: ""
									} — re-vendor the entry to clear it: \`savvy repos remove ${name}\`, then \`savvy repos add\` with the orientation the remove result hands back`,
									manifestValue: expectedPath,
									observedValue: relativeToModules,
								}),
							);
						}

						// A local registration that matches no manifest entry's canonical
						// name. Three different states land here, told apart by
						// `.gitmodules`:
						//
						// - The section is CLAIMED BY PATH: a manifest entry re-slugged
						//   after vendoring still pairs with it through its `path` field
						//   (the `pathMismatch` above reports the name divergence). The
						//   registration backs that live entry — it is neither stale nor an
						//   orphan, and deregister refuses it — so it is reported as the
						//   ENTRY's divergence (named for the entry, carrying its
						//   canonical path as `manifestValue`, like the per-entry branch
						//   above) with the same re-vendor remedy: `remove` finds the
						//   section by path and `add` re-creates it canonically. This is
						//   the branch for an UNCLONED worktree; a cloned one is already
						//   `explained` by its gitdir above.
						// - The section is STILL DECLARED and unclaimed: the manifest
						//   and `.gitmodules` disagree (the `orphanGitmodulesEntry` above
						//   reports that), which is a mid-add/remove transition. The
						//   registration is backing a live section — it is NOT stale, and
						//   deregistering it would break the checkout. The finding stays
						//   (it is real local state) but names the transition and a
						//   non-destructive fix.
						// - The section is ABSENT from `.gitmodules` too: nothing in this
						//   branch declares it, so the registration is stale for THIS
						//   checkout. Local git config is unversioned and shared across
						//   branches, though, so another branch may still vendor the path —
						//   switching back is then the cheap fix, and deregister is right
						//   only when no branch vendors it.
						for (const registeredName of registeredNames) {
							if (
								!registeredName.startsWith(`${REPOS_DIR}/`) ||
								canonicalNames.has(registeredName) ||
								explained.has(registeredName)
							) {
								continue;
							}
							const claimant = sections.claimedByPath.get(registeredName);
							if (claimant !== undefined) {
								const claimantPath = `${REPOS_DIR}/${claimant}`;
								found.push(
									RepoDrift.make({
										name: claimant,
										kind: "localRegistrationDivergence",
										detail: `local git config registers submodule "${registeredName}", the .gitmodules section manifest entry "${claimant}" claims by its path "${claimantPath}" under a diverged name (see pathMismatch) — it backs that live entry rather than a leftover, so do not deregister it; re-vendor the entry to canonicalize both: \`savvy repos remove ${claimant}\`, then \`savvy repos add\` with the orientation the remove result hands back`,
										manifestValue: claimantPath,
										observedValue: registeredName,
									}),
								);
								continue;
							}
							if (sections.orphans.has(registeredName)) {
								found.push(
									RepoDrift.make({
										name: registeredName,
										kind: "localRegistrationDivergence",
										detail: `local git config registers submodule "${registeredName}", which backs a .gitmodules section that is still declared but matches no manifest entry — the manifest and .gitmodules disagree (see orphanGitmodulesEntry), a mid-add/remove transition rather than a leftover registration; finish or revert the add/remove that left them disagreeing, and do not remove this registration`,
										observedValue: registeredName,
									}),
								);
								continue;
							}
							found.push(
								RepoDrift.make({
									name: registeredName,
									kind: "localRegistrationDivergence",
									// Unlike the per-entry divergence above, the `git submodule
									// sync` + `init` remedy does NOT apply here: there is no
									// manifest entry left to re-register, so the only fix is to
									// drop the section outright. Say that, or the report names a
									// problem whose stated remedy is for a different one.
									detail: `local git config registers submodule "${registeredName}", which matches no manifest entry or .gitmodules section — a stale registration left behind by a rename, an unvendoring, or a branch switch (local git config is shared across branches, so if another branch still vendors this path, switching back to it is the cheap fix); only when no branch vendors it, clear it with \`savvy repos deregister ${registeredName}\``,
									observedValue: registeredName,
								}),
							);
						}

						return found;
					});

				const check = (root: string) =>
					Effect.gen(function* () {
						const manifest = yield* configStore.read(root);
						const manifestEntries = Object.entries(manifest.repos);
						const gitmodulesPath = path.join(root, ".gitmodules");

						// Only a `NotFound`-classified read failure means "no .gitmodules
						// yet" -- `Effect.option` used to fold EVERY failure (a
						// permission-denied stat, a broken symlink, an unreadable mount)
						// into the same `None`, silently reporting a real I/O problem as
						// "every manifest entry is unregistered." Any other failure
						// propagates as `GitSubmoduleError`, the same classification
						// `ReposManager` uses for its own `.gitmodules` reads.
						const gitmodulesText = yield* fs.readFileString(gitmodulesPath).pipe(
							Effect.map(Option.some),
							Effect.catchTag("PlatformError", (error) =>
								error.reason._tag === "NotFound"
									? Effect.succeed(Option.none<string>())
									: Effect.fail(asSubmoduleError("read .gitmodules", gitmodulesPath)(error)),
							),
						);

						// No `.gitmodules` at all: every manifest entry is unregistered —
						// there is nothing else to reconcile against.
						if (Option.isNone(gitmodulesText)) {
							const drifts: RepoDrift[] = manifestEntries.map(([name, entry]) =>
								RepoDrift.make({
									name,
									kind: "unregisteredManifestEntry",
									detail: `manifest entry "${name}" has no corresponding .gitmodules section (.gitmodules is absent)`,
									manifestValue: entry.url,
								}),
							);
							// The local config is an INDEPENDENT authority — a stale
							// `submodule.<name>.*` section survives `.gitmodules` being
							// deleted, and reporting clean here hid exactly that. The
							// nested-submodule probe is deliberately not run: with nothing
							// registered, every entry is already reported unregistered
							// above, which is the dominant signal.
							drifts.push(
								...(yield* localRegistrationDrifts(root, manifestEntries, {
									orphans: new Set<string>(),
									claimedByPath: new Map<string, string>(),
								})),
							);
							return ReposDriftReport.make({ drifts, clean: drifts.length === 0 });
						}

						const parsed = Gitmodules.parseResult(gitmodulesText.value);
						if (Result.isFailure(parsed)) {
							// A parse failure blocks reconciliation entirely -- report it as
							// the sole drift rather than an error, and rather than guessing
							// at per-entry state from an undecodable document.
							return ReposDriftReport.make({
								drifts: [
									RepoDrift.make({
										name: ".gitmodules",
										kind: "gitmodulesUnparsable",
										detail: `.gitmodules failed to parse: ${parsed.failure.message}`,
									}),
								],
								clean: false,
							});
						}
						const gitmodules = parsed.success;

						const statuses = yield* git
							.submoduleStatus(root)
							.pipe(Effect.mapError(asSubmoduleError("git submodule status", root)));
						const statusByPath = new Map(statuses.map((status) => [status.path, status]));

						const drifts: RepoDrift[] = [];

						// The pairing is the shared pure `pairManifestSections`, so
						// `ReposManager.deregister` classifies a section exactly as this
						// report does.
						const pairedByName = pairManifestSections(
							manifestEntries.map(([name]) => name),
							gitmodules.entries,
						);
						const matchedSectionNames = new Set([...pairedByName.values()].map((paired) => paired.section.name));

						for (const [name, entry] of manifestEntries) {
							const expectedPath = `${REPOS_DIR}/${name}`;
							const paired = pairedByName.get(name);
							if (!paired) {
								drifts.push(
									RepoDrift.make({
										name,
										kind: "unregisteredManifestEntry",
										detail: `manifest entry "${name}" has no corresponding .gitmodules section`,
										manifestValue: entry.url,
									}),
								);
								continue;
							}
							const { section, viaPath } = paired;
							const pathMatch = viaPath ? section : undefined;

							if (pathMatch) {
								drifts.push(
									RepoDrift.make({
										name,
										kind: "pathMismatch",
										detail: `manifest entry "${name}" paired with .gitmodules section "${pathMatch.name}" by its path "${expectedPath}" -- the section name diverges from the manifest entry name`,
										manifestValue: name,
										observedValue: pathMatch.name,
									}),
								);
							} else if (section.path !== expectedPath) {
								drifts.push(
									RepoDrift.make({
										name,
										kind: "pathMismatch",
										detail: `manifest entry "${name}" expects path "${expectedPath}" but .gitmodules records "${section.path}"`,
										manifestValue: expectedPath,
										observedValue: section.path,
									}),
								);
							}

							if (section.url !== entry.url) {
								drifts.push(
									RepoDrift.make({
										name,
										kind: "urlMismatch",
										detail: `manifest entry "${name}" expects url "${entry.url}" but .gitmodules records "${section.url}"`,
										manifestValue: entry.url,
										observedValue: section.url,
									}),
								);
							}

							if (section.shallow !== true) {
								drifts.push(
									RepoDrift.make({
										name,
										kind: "missingShallow",
										// The config key is keyed by the `.gitmodules` SECTION
										// name (the path form git derives it from,
										// `submodule.<path>.shallow`), never the bare manifest
										// key -- `section.name` is that canonical name, exactly
										// the value paired against `name` above.
										detail: `.gitmodules does not record submodule.${section.name}.shallow = true`,
										observedValue: section.shallow === undefined ? "unset" : String(section.shallow),
									}),
								);
							}

							const repoPath = path.join(root, section.path);
							const present = yield* isPresent(repoPath);
							const status = statusByPath.get(section.path);

							if (!present || status?.state === "uninitialized") {
								drifts.push(
									RepoDrift.make({
										name,
										kind: "missingWorktree",
										detail: `manifest entry "${name}" expects a checked-out worktree at "${section.path}" but none is present`,
									}),
								);
							} else if (status?.state === "outOfSync") {
								drifts.push(
									RepoDrift.make({
										name,
										kind: "checkoutDiverged",
										detail: `the worktree checked out at "${section.path}" no longer matches the commit recorded in the superproject index`,
									}),
								);
							} else if (status?.state === "conflict") {
								// `DriftKind` has no dedicated "conflict" literal -- report it
								// under `checkoutDiverged` (the worktree's checkout state does
								// not match a clean, reconciled commit either way) but keep
								// the detail text specific so this is never mistaken for a
								// plain out-of-sync gitlink.
								drifts.push(
									RepoDrift.make({
										name,
										kind: "checkoutDiverged",
										detail: `submodule index entry for "${section.path}" is in an unresolved merge conflict`,
									}),
								);
							}
						}

						// Any `.gitmodules` section not claimed by a manifest entry above
						// is an orphan -- registered with git but unknown to the manifest.
						// The local-registration check below keys its transition finding
						// on this SAME set (and its path-claimed finding on the pass-2
						// pairings), so a detail that says "see orphanGitmodulesEntry"
						// always has one to see.
						const orphanSectionNames = new Set<string>();
						const claimedByPath = new Map<string, string>();
						for (const [name, paired] of pairedByName) {
							if (paired.viaPath) {
								claimedByPath.set(paired.section.name, name);
							}
						}
						for (const section of gitmodules.entries) {
							if (matchedSectionNames.has(section.name)) {
								continue;
							}
							// A section outside the vendored root (okfit's
							// `bundles/shared`, a host repo's own submodule) is not ours:
							// no manifest entry could ever claim it, so "no corresponding
							// manifest entry" is not a disagreement. Both its name AND its
							// path must be outside — a `.repos/`-named section pointing
							// elsewhere is still a vendored-repo registration gone wrong.
							if (!isVendoredPath(section.path) && !isVendoredPath(section.name)) {
								continue;
							}
							orphanSectionNames.add(section.name);
							drifts.push(
								RepoDrift.make({
									name: section.name,
									kind: "orphanGitmodulesEntry",
									detail: `.gitmodules section "${section.name}" has no corresponding manifest entry`,
									observedValue: section.path,
								}),
							);
						}

						drifts.push(
							...(yield* localRegistrationDrifts(root, manifestEntries, {
								orphans: orphanSectionNames,
								claimedByPath,
							})),
						);

						// --- One level down: a vendored repo's OWN submodules ----------
						// Sparse-checkout governs only the parent's TRACKED files; an
						// initialized submodule's working tree belongs to its own
						// repository, so sparse cannot evict it and the manifest's
						// `sparse` list silently does not cover gitlink entries. Once
						// something has run a recursive init, the nested trees sit
						// outside every authority reconciled above — which is how a
						// vendored repo pinned at one version can present source from
						// another, the exact failure vendoring exists to prevent.
						for (const [name] of manifestEntries) {
							const repoPath = path.join(root, REPOS_DIR, name);
							if (!(yield* isPresent(repoPath))) {
								continue;
							}
							// A vendored tree with no `.gitmodules` of its own yields an
							// empty listing, not a failure. A genuine git failure here is
							// swallowed rather than propagated: this is an extra level of
							// depth on a report whose other eight kinds are already
							// computed, and a nested-status hiccup must not turn the whole
							// drift report into an error.
							const nested = yield* git.submoduleStatus(repoPath).pipe(Effect.orElseSucceed(() => []));
							for (const nestedEntry of nested) {
								if (nestedEntry.state === "current" || nestedEntry.state === "uninitialized") {
									continue;
								}
								drifts.push(
									RepoDrift.make({
										name,
										kind: "nestedSubmoduleDivergence",
										detail: `vendored repo "${name}" has its own submodule "${nestedEntry.path}" checked out at ${nestedEntry.sha}, which does not match what "${name}"'s pinned commit records — reading it would consult a stale authority; \`savvy repos restore ${name}\` deinitializes it`,
										observedValue: nestedEntry.sha,
									}),
								);
							}
						}

						return ReposDriftReport.make({ drifts, clean: drifts.length === 0 });
					});

				return { check };
			}),
		);
}

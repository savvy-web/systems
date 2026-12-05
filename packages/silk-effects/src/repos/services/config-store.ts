import { AtomicFile } from "@effected/files";
import { Context, Effect, FileSystem, Layer, Path, Schedule, Schema } from "effect";
import { MANIFEST_PATH, REPOS_DIR } from "../constants.js";
import { ReposConfigError } from "../errors.js";
import { ReposManifestFile } from "../schemas/manifest.js";

/**
 * The {@link ReposConfigStore} service shape.
 * @public
 */
export interface ReposConfigStoreShape {
	readonly exists: (root: string) => Effect.Effect<boolean>;
	readonly read: (root: string) => Effect.Effect<ReposManifestFile, ReposConfigError>;
	readonly write: (root: string, manifest: ReposManifestFile) => Effect.Effect<void, ReposConfigError>;
	/**
	 * Serialized read-modify-write: acquires an exclusive-create lock file
	 * beside the manifest, reads the current manifest (an absent manifest is
	 * passed to `fn` as `{ repos: {} }` — `update` can initialize), runs `fn`,
	 * writes the result, and always releases the lock. Concurrent callers
	 * queue behind the lock rather than racing a lost update.
	 */
	readonly update: (
		root: string,
		fn: (manifest: ReposManifestFile) => ReposManifestFile | Effect.Effect<ReposManifestFile, ReposConfigError>,
	) => Effect.Effect<ReposManifestFile, ReposConfigError>;
}

/**
 * Reads, validates, and writes the .repos/config.json manifest.
 * @public
 */
export class ReposConfigStore extends Context.Service<ReposConfigStore, ReposConfigStoreShape>()(
	"@savvy-web/silk-effects/ReposConfigStore",
) {
	/**
	 * Production layer over the core FileSystem.
	 * @public
	 */
	static readonly layer: Layer.Layer<ReposConfigStore, never, FileSystem.FileSystem | Path.Path> = Layer.effect(
		this,
		Effect.gen(function* () {
			const fs = yield* FileSystem.FileSystem;
			const path = yield* Path.Path;
			const manifestPath = (root: string) => path.join(root, MANIFEST_PATH);

			const exists = (root: string) => fs.exists(manifestPath(root)).pipe(Effect.orElseSucceed(() => false));

			const read = (root: string) =>
				Effect.gen(function* () {
					// A failing stat is NOT the same thing as "the file is absent" --
					// it can mean a permissions error, a broken symlink, or an
					// unreadable mount. Only a stat that SUCCEEDS and returns false
					// means "no manifest yet" (kind "missing"); a failing stat is a
					// real, surfaced error (kind "invalid") so callers that treat
					// "missing" as "safe to reinitialize" (see `ReposManager.add`)
					// can never mistake a transient I/O failure for an empty
					// manifest.
					const present = yield* fs.exists(manifestPath(root)).pipe(
						Effect.mapError(
							(cause) =>
								new ReposConfigError({
									path: manifestPath(root),
									reason: `stat failed: ${String(cause)}`,
									kind: "invalid",
								}),
						),
					);
					if (!present) {
						return yield* Effect.fail(
							new ReposConfigError({ path: manifestPath(root), reason: "no such file", kind: "missing" }),
						);
					}
					const text = yield* fs
						.readFileString(manifestPath(root))
						.pipe(
							Effect.mapError(
								(cause) => new ReposConfigError({ path: manifestPath(root), reason: String(cause), kind: "invalid" }),
							),
						);
					const json = yield* Effect.try({
						try: () => JSON.parse(text) as unknown,
						catch: (cause) =>
							new ReposConfigError({
								path: manifestPath(root),
								reason: `invalid JSON: ${String(cause)}`,
								kind: "invalid",
							}),
					});
					return yield* Schema.decodeUnknownEffect(ReposManifestFile)(json).pipe(
						Effect.mapError(
							(cause) => new ReposConfigError({ path: manifestPath(root), reason: String(cause), kind: "invalid" }),
						),
					);
				});

			const write = (root: string, manifest: ReposManifestFile) =>
				Effect.gen(function* () {
					const dir = path.join(root, REPOS_DIR);
					yield* fs.makeDirectory(dir, { recursive: true }).pipe(
						Effect.mapError(
							(cause) =>
								new ReposConfigError({
									path: manifestPath(root),
									reason: `mkdir failed: ${String(cause)}`,
									kind: "invalid",
								}),
						),
					);
					const encoded = yield* Schema.encodeEffect(ReposManifestFile)(manifest).pipe(
						Effect.mapError(
							(cause) => new ReposConfigError({ path: manifestPath(root), reason: String(cause), kind: "invalid" }),
						),
					);
					// Readers never observe a partially-written manifest, and a failed
					// write leaves the old one and no temp file. A symlinked manifest
					// keeps its link: the write lands on the file it points to.
					yield* AtomicFile.write(manifestPath(root), `${JSON.stringify(encoded, null, "\t")}\n`).pipe(
						Effect.provideService(FileSystem.FileSystem, fs),
						Effect.provideService(Path.Path, path),
						Effect.mapError(
							(cause) => new ReposConfigError({ path: manifestPath(root), reason: String(cause), kind: "invalid" }),
						),
					);
				});

			// The manifest lock is the kit's `AtomicFile.withLock`: an exclusive
			// create (one caller wins), a token-guarded release (a holder never
			// removes a lock someone took over from it) and a single-winner
			// takeover of a stale lock.
			//
			// A held lock is retried with exponential backoff, capped at 2s total
			// elapsed -- long enough to ride out a contending writer's
			// read-modify-write cycle, short enough that a genuinely stuck lock
			// fails fast rather than hanging the caller.
			//
			// A lock left behind by a killed/crashed holder is presumed abandoned
			// once it is older than `LOCK_STALE_AFTER` and taken over, mirroring
			// `STALE_LOCK_MAX_AGE_MS`'s reasoning in `manager.ts` for the analogous
			// `index.lock`/`shallow.lock` case. A lock from an older savvy (an
			// empty file) is judged by its mtime under the same rule.
			const LOCK_STALE_AFTER = "60 seconds";
			const LOCK_TIMEOUT = "2 seconds";
			const lockRetry = Schedule.exponential("25 millis");

			const update = (
				root: string,
				fn: (manifest: ReposManifestFile) => ReposManifestFile | Effect.Effect<ReposManifestFile, ReposConfigError>,
			) =>
				Effect.gen(function* () {
					const lockPath = `${manifestPath(root)}.lock`;
					yield* fs
						.makeDirectory(path.join(root, REPOS_DIR), { recursive: true })
						.pipe(
							Effect.mapError(
								(cause) =>
									new ReposConfigError({ path: lockPath, reason: `mkdir failed: ${String(cause)}`, kind: "invalid" }),
							),
						);
					const body = Effect.gen(function* () {
						const manifest: ReposManifestFile = yield* read(root).pipe(
							Effect.catchTag("ReposConfigError", (error) =>
								error.kind === "missing" ? Effect.succeed({ repos: {} } as ReposManifestFile) : Effect.fail(error),
							),
						);
						const result = fn(manifest);
						const next = Effect.isEffect(result) ? yield* result : result;
						yield* write(root, next);
						return next;
					});
					return yield* AtomicFile.withLock(lockPath, body, {
						staleAfter: LOCK_STALE_AFTER,
						timeout: LOCK_TIMEOUT,
						retry: lockRetry,
					}).pipe(
						Effect.provideService(FileSystem.FileSystem, fs),
						Effect.provideService(Path.Path, path),
						Effect.catchTags({
							// Name the path AND the remedy: reaching this means either a
							// genuinely active holder or a lock not yet old enough to take
							// over.
							AtomicFileLockBusyError: (cause) =>
								Effect.fail(
									new ReposConfigError({
										path: lockPath,
										reason: `timed out acquiring lock after 2s at ${lockPath}: ${String(cause)}. If no other savvy process is running, a previous run likely crashed while holding it -- remove ${lockPath} and retry.`,
										kind: "invalid",
									}),
								),
							AtomicFileLockConflictError: (cause) =>
								Effect.fail(new ReposConfigError({ path: lockPath, reason: String(cause), kind: "invalid" })),
							AtomicFileLockError: (cause) =>
								Effect.fail(new ReposConfigError({ path: lockPath, reason: String(cause), kind: "invalid" })),
						}),
					);
				});

			return { exists, read, write, update };
		}),
	);
}

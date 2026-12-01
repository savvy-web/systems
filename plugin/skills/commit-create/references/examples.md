# Commit message examples

## Good examples

These are the target. Note how much they leave out.

### Bullets — a commit that did several separable things

```text
feat(actions): canonicalize GitHub Actions skills

- Consolidate Actions skills into indexed guidance with focused references
- Add action design and repository structure skills
- Preload the complete Actions skill suite in action-engineer
- Validate construct coverage across exported package APIs

Signed-off-by: Spencer Beggs <spencer@savvyweb.systems>
```

### Bullets with a Closes trailer

```text
feat: add deferred runtime action capabilities

- Add branch, cache digest, child environment, lockfile, and npm cache APIs
- Document schemastore usage and correct its example
- Publish changesets for package and dependency updates

Closes #218

Signed-off-by: Spencer Beggs <spencer@savvyweb.systems>
```

### Prose — one idea worth two sentences

Reach for this shape only when the point is a trap or constraint the diff
does not reveal on its own.

```text
ai(design): record the duplicate-service-identity trap

Two resolved copies of one @effected package are two distinct Context.Service tags, so a layer built from one does not satisfy a requirement expressed by the other.

It surfaces as a service reading unprovided in a graph that visibly provides it, not as a version error, which sends a reader looking for a signature change that never happened.

Closes #16, #17, #18

Signed-off-by: Spencer Beggs <spencer@savvyweb.systems>
```

### No body at all

```text
tdd(14:green): implement scope validator for tdd commits

Signed-off-by: Spencer Beggs <spencer@savvyweb.systems>
```

---

## Bad examples

```text
feat: Updated Things
```

Problems: past tense ("Updated"), vague ("Things"), capital U.

```text
fix: fixed the bug where the thing crashes when the other thing is missing and also updated the error message and added a test
```

Problems: past tense, run-on subject over 100 chars, multiple distinct changes crammed into one line.

```text
chore: dependency updates

## Changes
- Updated `effect` from 3.1.0 to 3.14.0
- Updated `@effect/cli` from 0.46.0 to 0.52.0
- Updated 47 transitive dependencies in the lockfile
```

Problems: markdown header in body, enumerating transitive lockfile entries.

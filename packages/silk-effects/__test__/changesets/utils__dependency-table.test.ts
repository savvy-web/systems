import type { Table } from "@effected/markdown";
import { Table as KitTable, Root, TableCell, TableRow, Text } from "@effected/markdown";
import { describe, expect, it } from "vitest";

import type { DependencyTableRow } from "../../src/changesets/schemas/dependency-table.js";
import {
	collapseDependencyRows,
	composeDependencyRows,
	parseDependencyTable,
	serializeDependencyTable,
	serializeDependencyTableToMarkdown,
	sortDependencyRows,
} from "../../src/changesets/utils/dependency-table.js";
import { emitKitMarkdown, parseKitMarkdown } from "../../src/changesets/utils/markdown-emit.js";

/** Parse markdown into kit nodes and extract the first table node. */
function getTable(md: string): Table {
	const table = parseKitMarkdown(md).children.find((n): n is Table => n.type === "table");
	if (!table) throw new Error("No table found in markdown");
	return table;
}

const VALID_TABLE = `| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| typescript | devDependency | updated | ^5.4.0 | ^5.6.0 |
| new-pkg | dependency | added | \u2014 | ^1.0.0 |
| old-pkg | dependency | removed | ^2.0.0 | \u2014 |`;

describe("parseDependencyTable", () => {
	it("parses a valid table into typed rows", () => {
		const rows = parseDependencyTable(getTable(VALID_TABLE));
		expect(rows).toHaveLength(3);
		expect(rows[0]).toEqual({
			dependency: "typescript",
			type: "devDependency",
			action: "updated",
			from: "^5.4.0",
			to: "^5.6.0",
		});
		expect(rows[1].action).toBe("added");
		expect(rows[1].from).toBe("\u2014");
		expect(rows[2].action).toBe("removed");
		expect(rows[2].to).toBe("\u2014");
	});

	it("is case-insensitive for column headers", () => {
		const md = `| dependency | type | action | from | to |
| --- | --- | --- | --- | --- |
| foo | dependency | updated | 1.0.0 | 2.0.0 |`;
		const rows = parseDependencyTable(getTable(md));
		expect(rows).toHaveLength(1);
	});

	it("throws on wrong number of columns", () => {
		const md = `| Dependency | Type | Action |
| --- | --- | --- |
| foo | dependency | updated |`;
		expect(() => parseDependencyTable(getTable(md))).toThrow(/columns/i);
	});

	it("throws on wrong column names", () => {
		const md = `| Package | Kind | Action | From | To |
| --- | --- | --- | --- | --- |
| foo | dependency | updated | 1.0.0 | 2.0.0 |`;
		expect(() => parseDependencyTable(getTable(md))).toThrow(/columns/i);
	});

	it("throws on invalid type value", () => {
		const md = `| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| foo | devDep | updated | 1.0.0 | 2.0.0 |`;
		expect(() => parseDependencyTable(getTable(md))).toThrow();
	});

	it("throws on empty table (header only)", () => {
		const md = `| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |`;
		expect(() => parseDependencyTable(getTable(md))).toThrow();
	});
});

describe("parseDependencyTable short rows", () => {
	it("reports a data row with fewer than five cells as an error, not a TypeError", () => {
		const row = (values: string[]) =>
			new TableRow({ children: values.map((value) => new TableCell({ children: [new Text({ value })] })) });
		const table = new KitTable({
			children: [row(["Dependency", "Type", "Action", "From", "To"]), row(["foo", "dependency", "added", "1.0.0"])],
		});
		let thrown: unknown;
		try {
			parseDependencyTable(table);
		} catch (error) {
			thrown = error;
		}
		expect(thrown).toBeInstanceOf(Error);
		expect(thrown).not.toBeInstanceOf(TypeError);
	});
});

describe("serializeDependencyTable", () => {
	it("produces a valid MDAST table node", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
		];
		const table = serializeDependencyTable(rows);
		expect(table.type).toBe("table");
		// Header row + 1 data row
		expect(table.children).toHaveLength(2);
	});

	it("round-trips through parse", () => {
		const original: DependencyTableRow[] = [
			{ dependency: "typescript", type: "devDependency", action: "updated", from: "^5.4.0", to: "^5.6.0" },
			{ dependency: "new-pkg", type: "dependency", action: "added", from: "\u2014", to: "^1.0.0" },
			{ dependency: "node", type: "runtime", action: "updated", from: "25.6.0", to: "26.0.0" },
			{ dependency: "pnpm", type: "packageManager", action: "updated", from: "11.22.0", to: "11.23.0" },
		];
		const table = serializeDependencyTable(original);
		const parsed = parseDependencyTable(table);
		expect(parsed).toEqual(original);
	});
});

describe("serializeDependencyTableToMarkdown", () => {
	it("produces valid markdown table string", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
		];
		const md = serializeDependencyTableToMarkdown(rows);
		expect(md).toMatch(/\|\s*Dependency\s*\|/);
		expect(md).toMatch(/\|\s*foo\s*\|/);
	});
});

describe("collapseDependencyRows", () => {
	it("collapses updated+updated to earliest from, latest to", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "devDependency", action: "updated", from: "^1.0.0", to: "^1.1.0" },
			{ dependency: "foo", type: "devDependency", action: "updated", from: "^1.1.0", to: "^1.2.0" },
		];
		const result = collapseDependencyRows(rows);
		expect(result).toHaveLength(1);
		expect(result[0]).toEqual({
			dependency: "foo",
			type: "devDependency",
			action: "updated",
			from: "^1.0.0",
			to: "^1.2.0",
		});
	});

	it("collapses added+updated to added with final to", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "added", from: "\u2014", to: "^1.0.0" },
			{ dependency: "foo", type: "dependency", action: "updated", from: "^1.0.0", to: "^1.1.0" },
		];
		const result = collapseDependencyRows(rows);
		expect(result).toHaveLength(1);
		expect(result[0].action).toBe("added");
		expect(result[0].from).toBe("\u2014");
		expect(result[0].to).toBe("^1.1.0");
	});

	it("drops added+removed (net zero)", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "added", from: "\u2014", to: "^1.0.0" },
			{ dependency: "foo", type: "dependency", action: "removed", from: "^1.0.0", to: "\u2014" },
		];
		const result = collapseDependencyRows(rows);
		expect(result).toHaveLength(0);
	});

	it("collapses updated+removed to removed with original from", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "updated", from: "^1.0.0", to: "^1.1.0" },
			{ dependency: "foo", type: "dependency", action: "removed", from: "^1.1.0", to: "\u2014" },
		];
		const result = collapseDependencyRows(rows);
		expect(result).toHaveLength(1);
		expect(result[0].action).toBe("removed");
		expect(result[0].from).toBe("^1.0.0");
		expect(result[0].to).toBe("\u2014");
	});

	it("collapses removed+added to updated (re-added)", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "removed", from: "^1.0.0", to: "\u2014" },
			{ dependency: "foo", type: "dependency", action: "added", from: "\u2014", to: "^2.0.0" },
		];
		const result = collapseDependencyRows(rows);
		expect(result).toHaveLength(1);
		expect(result[0].action).toBe("updated");
		expect(result[0].from).toBe("^1.0.0");
		expect(result[0].to).toBe("^2.0.0");
	});

	it("keeps rows with different dependency+type keys separate", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
			{ dependency: "bar", type: "devDependency", action: "updated", from: "3.0.0", to: "4.0.0" },
		];
		const result = collapseDependencyRows(rows);
		expect(result).toHaveLength(2);
	});

	it("handles contradictory removed+updated by keeping later entry", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "removed", from: "^1.0.0", to: "\u2014" },
			{ dependency: "foo", type: "dependency", action: "updated", from: "^1.0.0", to: "^2.0.0" },
		];
		const result = collapseDependencyRows(rows);
		expect(result).toHaveLength(1);
		expect(result[0].action).toBe("updated");
	});

	it("handles contradictory updated+added by keeping later entry", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "updated", from: "^1.0.0", to: "^2.0.0" },
			{ dependency: "foo", type: "dependency", action: "added", from: "\u2014", to: "^3.0.0" },
		];
		const result = collapseDependencyRows(rows);
		expect(result).toHaveLength(1);
		expect(result[0].action).toBe("added");
	});

	it("passes through single rows unchanged", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "foo", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
		];
		const result = collapseDependencyRows(rows);
		expect(result).toEqual(rows);
	});
});

describe("sortDependencyRows", () => {
	it("sorts by action: removed, updated, added", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "c", type: "dependency", action: "added", from: "\u2014", to: "1.0.0" },
			{ dependency: "a", type: "dependency", action: "removed", from: "1.0.0", to: "\u2014" },
			{ dependency: "b", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
		];
		const result = sortDependencyRows(rows);
		expect(result.map((r) => r.action)).toEqual(["removed", "updated", "added"]);
	});

	it("sorts by type alphabetically within same action", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "a", type: "workspace", action: "updated", from: "1.0.0", to: "2.0.0" },
			{ dependency: "b", type: "config", action: "updated", from: "1.0.0", to: "2.0.0" },
			{ dependency: "c", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
		];
		const result = sortDependencyRows(rows);
		expect(result.map((r) => r.type)).toEqual(["config", "dependency", "workspace"]);
	});

	it("sorts by dependency name alphabetically within same action+type", () => {
		const rows: DependencyTableRow[] = [
			{ dependency: "zlib", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
			{ dependency: "axios", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
			{ dependency: "moment", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
		];
		const result = sortDependencyRows(rows);
		expect(result.map((r) => r.dependency)).toEqual(["axios", "moment", "zlib"]);
	});
});

describe("dependency table cells survive the canonical escaping", () => {
	/**
	 * Cells whose characters the canonical stringifier would otherwise escape
	 * in the raw bytes. Dependency-table cells opt into literal emission
	 * (`escapeStyle: "literal"`), so these values are written verbatim; only
	 * escaping that defends the containing table's structure (a cell's `|`)
	 * still applies. Cell VALUES still round-trip byte-identically through
	 * parse and never accumulate escape layers across emit/parse cycles.
	 */
	const ESCAPE_BAIT: DependencyTableRow[] = [
		{ dependency: "@effected/semver", type: "dependency", action: "updated", from: "~0.2.0", to: "~0.2.1" },
		{ dependency: "some_pkg", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
		{ dependency: "_private", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
	];

	it("emits ~ and word-edge _ literally, with no backslash escaping", () => {
		const md = serializeDependencyTableToMarkdown(ESCAPE_BAIT);
		expect(md).toContain("| ~0.2.0 |");
		expect(md).toContain("| ~0.2.1 |");
		expect(md).toContain("| some_pkg |");
		expect(md).toContain("| _private |");
		expect(md).not.toContain("\\~");
		expect(md).not.toContain("\\_");
	});

	it("round-trips cell values byte-identically through markdown", () => {
		const md = serializeDependencyTableToMarkdown(ESCAPE_BAIT);
		expect(parseDependencyTable(getTable(md))).toEqual(ESCAPE_BAIT);
	});

	it("does not accumulate escape layers across emit/parse cycles", () => {
		const first = serializeDependencyTableToMarkdown(ESCAPE_BAIT);
		const reparsed = parseDependencyTable(getTable(first));
		const second = serializeDependencyTableToMarkdown(reparsed);
		expect(second).toBe(first);
	});

	it("normalizes an old escaped-spelling table to the new literal spelling on reserialize", () => {
		const oldSpelling = `| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/semver | dependency | updated | \\~0.2.0 | \\~0.2.1 |
| \\_private | dependency | updated | 1.0.0 | 2.0.0 |`;
		const rows = parseDependencyTable(getTable(oldSpelling));
		expect(rows).toEqual([ESCAPE_BAIT[0], ESCAPE_BAIT[2]]);
		const reserialized = serializeDependencyTableToMarkdown(rows);
		expect(reserialized).toContain("| ~0.2.0 |");
		expect(reserialized).toContain("| ~0.2.1 |");
		expect(reserialized).toContain("| _private |");
		expect(reserialized).not.toContain("\\~");
		expect(reserialized).not.toContain("\\_");
	});

	it("parses an escaped-spelling table and a literal-spelling table to identical row values", () => {
		const escaped = `| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/semver | dependency | updated | \\~0.2.0 | \\~0.2.1 |
| some\\_pkg | dependency | updated | 1.0.0 | 2.0.0 |`;
		const literal = `| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/semver | dependency | updated | ~0.2.0 | ~0.2.1 |
| some_pkg | dependency | updated | 1.0.0 | 2.0.0 |`;
		expect(parseDependencyTable(getTable(escaped))).toEqual(parseDependencyTable(getTable(literal)));
	});

	it("escapes a pipe so it cannot break out of its cell", () => {
		const withPipe: DependencyTableRow[] = [
			{ dependency: "weird|name", type: "dependency", action: "updated", from: "1.0.0", to: "2.0.0" },
		];
		const md = serializeDependencyTableToMarkdown(withPipe);
		// The structural escape must survive in the RAW bytes — literal
		// emission opts out of cosmetic escaping only, never the escape that
		// keeps a `|` from splitting the cell.
		expect(md).toContain("weird\\|name");
		expect(parseDependencyTable(getTable(md))[0]?.dependency).toBe("weird|name");
	});

	it("still escapes markdown in ordinary prose outside a table", () => {
		const md = emitKitMarkdown(parseKitMarkdown("bumped _private and some_snake_case today\n"));
		expect(md).toContain("\\_private");
		expect(md).toContain("some_snake_case");
	});

	it("emits the same cell escaping when the table is part of a document", () => {
		// The aggregate-dependency-tables plugin inserts the mdast node into a
		// changeset AST, which is stringified through the shared emit boundary,
		// so document-level and standalone serialization agree byte-for-byte.
		const table = serializeDependencyTable(ESCAPE_BAIT);
		const md = emitKitMarkdown(new Root({ children: [table] }));
		expect(md.trim()).toBe(serializeDependencyTableToMarkdown(ESCAPE_BAIT));
	});
});

describe("composeDependencyRows", () => {
	const D = "\u2014";
	const row = (
		dependency: string,
		action: DependencyTableRow["action"],
		from: string,
		to: string,
		type: DependencyTableRow["type"] = "dependency",
	): DependencyTableRow => ({ dependency, type, action, from, to });

	it("keeps the pending From and takes the later To for an updated + updated pair", () => {
		expect(
			composeDependencyRows([row("a", "updated", "1.0.0", "2.0.0")], [row("a", "updated", "2.0.0", "3.0.0")]),
		).toEqual([row("a", "updated", "1.0.0", "3.0.0")]);
	});

	it("drops a row moved and moved back", () => {
		expect(
			composeDependencyRows([row("a", "updated", "1.0.0", "2.0.0")], [row("a", "updated", "2.0.0", "1.0.0")]),
		).toEqual([]);
	});

	it("added + updated stays added with the later To", () => {
		expect(composeDependencyRows([row("a", "added", D, "1.0.0")], [row("a", "updated", "1.0.0", "2.0.0")])).toEqual([
			row("a", "added", D, "2.0.0"),
		]);
	});

	it("added + removed drops the row", () => {
		expect(composeDependencyRows([row("a", "added", D, "1.0.0")], [row("a", "removed", "1.0.0", D)])).toEqual([]);
	});

	it("removed + added becomes updated from the pending From, or drops when it comes back at the same version", () => {
		expect(composeDependencyRows([row("a", "removed", "1.0.0", D)], [row("a", "added", D, "2.0.0")])).toEqual([
			row("a", "updated", "1.0.0", "2.0.0"),
		]);
		expect(composeDependencyRows([row("a", "removed", "1.0.0", D)], [row("a", "added", D, "1.0.0")])).toEqual([]);
	});

	it("updated + removed becomes removed from the pending From", () => {
		expect(composeDependencyRows([row("a", "updated", "1.0.0", "2.0.0")], [row("a", "removed", "2.0.0", D)])).toEqual([
			row("a", "removed", "1.0.0", D),
		]);
	});

	it("reads a contradictory pair from its endpoints: updated + added is updated from the pending From", () => {
		expect(composeDependencyRows([row("a", "updated", "1.0.0", "2.0.0")], [row("a", "added", D, "3.0.0")])).toEqual([
			row("a", "updated", "1.0.0", "3.0.0"),
		]);
	});

	it("keeps rows only one side has, keys on dependency + type, and sorts the result", () => {
		const composed = composeDependencyRows(
			[row("kept", "updated", "1.0.0", "2.0.0"), row("a", "updated", "1.0.0", "2.0.0", "peerDependency")],
			[row("new", "added", D, "1.0.0"), row("a", "updated", "2.0.0", "3.0.0")],
		);
		expect(composed).toEqual([
			row("a", "updated", "2.0.0", "3.0.0"),
			row("kept", "updated", "1.0.0", "2.0.0"),
			row("a", "updated", "1.0.0", "2.0.0", "peerDependency"),
			row("new", "added", D, "1.0.0"),
		]);
	});
});

import { describe, expect, test } from "vitest";
import type { PublicTool } from "../../../shared/types";
import { countFree, groupByCategory, splitIntoColumns } from "./catalog-summary";

describe("catalog summary", () => {
	const tools: PublicTool[] = [
		{ name: "Wheelbarrow", category: "garden", isOnLoan: true },
		{ name: "Cordless drill", category: "power-tools", isOnLoan: false },
		{ name: "Leaf rake", category: "garden", isOnLoan: false },
	];

	test("counts the tools nobody has", () => {
		expect(countFree(tools)).toBe(2);
	});

	test("groups in the design's order and leaves out empty categories", () => {
		expect(groupByCategory(tools).map((group) => [group.category, group.freeCount, group.tools.length])).toEqual([
			["power-tools", 1, 1],
			["garden", 1, 2],
		]);
	});

	test("splits the groups into two columns in order", () => {
		const columns = splitIntoColumns(groupByCategory(tools));

		expect(columns.map((column) => column.map((group) => group.category))).toEqual([["power-tools"], ["garden"]]);
	});
});

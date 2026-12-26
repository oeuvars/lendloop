import { describe, expect, it } from "vitest";
import { longestWordWidth } from "./longest-word";

describe("longestWordWidth", () => {
	// The widths the browser draws in the font of the titles.
	it.each([
		["Wheelbarrow", 5.57],
		["Reciprocating", 5.62],
		["reciprocating", 5.39],
		["Rechargeable", 5.59],
		["Thermometer", 5.62],
		["Weatherproof", 5.69],
		["Waterproofing", 5.92],
		["Dehumidifier", 5.28],
		["Screwdriver", 4.89],
		["Refrigerator", 4.82],
		["Paddleboard", 5.15],
		["Hedgetrimmer", 6.04],
		["Sledgehammer", 6.3],
		["Commemorative", 6.86],
		["Communications", 7],
		["Photographic", 5.46],
		["Woodburning", 5.61],
	])("never takes %s for narrower than it is drawn", (word, drawn) => {
		const estimate = longestWordWidth(word);

		expect(estimate).toBeGreaterThanOrEqual(drawn);
		expect(estimate).toBeLessThanOrEqual(drawn + 0.6);
	});

	it.each(["Wheelbarrow and a spade", "A spade and Wheelbarrow", "A Wheelbarrow, or two"])(
		"finds the longest word of %s",
		(title) => {
			expect(longestWordWidth(title)).toBeGreaterThanOrEqual(longestWordWidth("Wheelbarrow"));
			expect(longestWordWidth(title)).toBeLessThan(longestWordWidth("Wheelbarrowbarrow"));
		},
	);

	it("ends a word after a hyphen, which stays with it", () => {
		expect(longestWordWidth("Professional-grade")).toBe(longestWordWidth("Professional-"));
		expect(longestWordWidth("Professional-")).toBeGreaterThan(longestWordWidth("Professional"));
	});

	it("keeps a word whole where a digit follows the hyphen", () => {
		expect(longestWordWidth("Sander-3000")).toBeGreaterThan(longestWordWidth("Sander-"));
	});

	it("gives 1 for an empty title", () => {
		expect(longestWordWidth("")).toBe(1);
	});
});

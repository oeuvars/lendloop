import { describe, expect, it } from "vitest";
import { longestWordWidth } from "./longest-word";

describe("longestWordWidth", () => {
	// The widths the browser draws in the font of the titles.
	it.each([
		["Wheelbarrow", 5.59],
		["Reciprocating", 5.74],
		["reciprocating", 5.44],
		["Rechargeable", 5.69],
		["Thermometer", 5.8],
		["Weatherproof", 5.81],
		["Waterproofing", 5.98],
		["Dehumidifier", 5.3],
		["Screwdriver", 5],
		["Refrigerator", 4.92],
		["Paddleboard", 5.29],
		["Hedgetrimmer", 6.09],
		["Sledgehammer", 6.35],
		["Commemorative", 6.99],
		["Communications", 7.08],
		["Photographic", 5.58],
		["Woodburning", 5.67],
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

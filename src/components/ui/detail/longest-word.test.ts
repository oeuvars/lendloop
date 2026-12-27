import { describe, expect, it } from "vitest";
import { longestWordWidth } from "./longest-word";

describe("longestWordWidth", () => {
	// The widths the browser draws the words of a title at, in the wider of its two faces.
	it.each([
		["Wheelbarrow", 5.86],
		["Reciprocating", 5.98],
		["reciprocating", 5.75],
		["Rechargeable", 5.93],
		["Thermometer", 6.04],
		["Weatherproof", 6.1],
		["Waterproofing", 6.3],
		["Dehumidifier", 5.57],
		["Screwdriver", 5.13],
		["Refrigerator", 5.2],
		["Paddleboard", 5.46],
		["Hedgetrimmer", 6.37],
		["Sledgehammer", 6.64],
		["Commemorative", 7.28],
		["Communications", 7.38],
		["Photographic", 5.82],
		["Woodburning", 5.98],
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

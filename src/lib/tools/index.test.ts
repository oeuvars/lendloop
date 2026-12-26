import { describe, expect, it } from "vitest";
import { TOOL } from "../../../shared/constants";
import { tools } from "./index";

describe("tools.categoryFrom", () => {
	it("reads every category", () => {
		for (const category of TOOL.CATEGORIES) expect(tools.categoryFrom(category)).toBe(category);
	});

	it("reads anything else as no category", () => {
		for (const value of [null, "", "Garden", "garden ", "boats"]) {
			expect(tools.categoryFrom(value)).toBeUndefined();
		}
	});
});

describe("tools.conditionFrom", () => {
	it("reads every condition and nothing else", () => {
		for (const condition of TOOL.CONDITIONS) expect(tools.conditionFrom(condition)).toBe(condition);
		for (const value of ["", "New", "mint"]) expect(tools.conditionFrom(value)).toBeUndefined();
	});
});

describe("tools.removalQuestionFor", () => {
	it("asks about the listing by its name", () => {
		expect(tools.removalQuestionFor({ name: "Tile cutter" })).toBe("Remove Tile cutter?");
	});
});

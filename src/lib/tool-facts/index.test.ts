import { describe, expect, it } from "vitest";
import { toolFacts } from "./index";

describe("toolFacts.of", () => {
	it("names the category and says what the condition is about", () => {
		expect(toolFacts.of({ category: "power-tools", condition: "good" })).toEqual([
			"Power tools",
			"Condition good",
		]);
		expect(toolFacts.of({ category: "other", condition: "worn" })).toEqual(["Other", "Condition worn"]);
	});
});

describe("toolFacts.summaryOf", () => {
	it("names the category, then the condition as the end of the line", () => {
		expect(toolFacts.summaryOf({ category: "garden", condition: "fair" })).toBe("Garden, fair");
		expect(toolFacts.summaryOf({ category: "power-tools", condition: "new" })).toBe("Power tools, new");
	});
});

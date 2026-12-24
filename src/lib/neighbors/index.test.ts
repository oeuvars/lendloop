import { describe, expect, it } from "vitest";
import { NeighborNames } from "./index";

describe("NeighborNames", () => {
	const names = new NeighborNames();

	it("writes the initial with a full stop", () => {
		expect(names.describe({ firstName: "Asha", lastInitial: "K" })).toBe("Asha K.");
	});

	it("leaves the first name alone when there is no initial", () => {
		expect(names.describe({ firstName: "Asha", lastInitial: "" })).toBe("Asha");
	});

	it("takes the first letter as a capital", () => {
		expect(names.initialOf({ firstName: "asha" })).toBe("A");
		expect(names.initialOf({ firstName: "" })).toBe("");
	});
});

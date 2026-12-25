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

	it("puts the badge after the name of a Trusted Lender", () => {
		const lender = { firstName: "Asha", lastInitial: "K", isTrustedLender: true };

		expect(names.describeLender(lender)).toBe("Asha K., Trusted Lender");
	});

	it("says the name alone for a lender without the badge", () => {
		const lender = { firstName: "Asha", lastInitial: "K", isTrustedLender: false };

		expect(names.describeLender(lender)).toBe("Asha K.");
	});

	it("puts the badge after a first name that has no initial", () => {
		const lender = { firstName: "Asha", lastInitial: "", isTrustedLender: true };

		expect(names.describeLender(lender)).toBe("Asha, Trusted Lender");
	});

	it("takes the first letter as a capital", () => {
		expect(names.initialOf({ firstName: "asha" })).toBe("A");
		expect(names.initialOf({ firstName: "" })).toBe("");
	});
});

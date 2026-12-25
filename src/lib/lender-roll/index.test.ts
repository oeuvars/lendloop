import { describe, expect, it } from "vitest";
import type { Id } from "../../../convex/_generated/dataModel";
import type { LenderAccount } from "../../../shared/types";
import { LenderRoll } from "./index";

describe("LenderRoll", () => {
	const roll = new LenderRoll();

	const lender = (firstName: string, account: Partial<LenderAccount> = {}): LenderAccount => ({
		userId: firstName.toLowerCase() as Id<"users">,
		firstName,
		lastInitial: "K",
		email: `${firstName.toLowerCase()}@neighbors.test`,
		isTrustedLender: false,
		listingCount: 2,
		...account,
	});

	it("puts those who list nothing now after those who list a tool, each in the order given", () => {
		const { groups, ids } = roll.queue([
			lender("Asha", { listingCount: 0 }),
			lender("Bela"),
			lender("Chitra", { listingCount: 0 }),
			lender("Omar"),
		]);

		expect(groups.map(({ title, rows }) => [title, rows.map(({ userId }) => userId)])).toEqual([
			["Neighbors who list a tool", ["bela", "omar"]],
			["No listed tools", ["asha", "chitra"]],
		]);
		expect(ids).toEqual(["bela", "omar", "asha", "chitra"]);
	});

	it.each([
		{ listingCount: 3, title: "Neighbors who list a tool" },
		{ listingCount: 0, title: "No listed tools" },
	])("leaves a group without a person out, at a count of $listingCount", ({ listingCount, title }) => {
		const { groups } = roll.queue([lender("Asha", { listingCount })]);

		expect(groups.map((group) => group.title)).toEqual([title]);
	});

	it("has no group and no id without a lender", () => {
		expect(roll.queue([])).toEqual({ groups: [], ids: [] });
	});

	it.each([
		{ listingCount: 0, line: "No listed tools" },
		{ listingCount: 1, line: "1 listed tool" },
		{ listingCount: 5, line: "5 listed tools" },
	])("writes a count of $listingCount as $line", ({ listingCount, line }) => {
		const [row] = roll.queue([lender("Asha", { listingCount })]).groups[0].rows;

		expect(row.line).toBe(line);
	});

	it("names a row and marks a Trusted Lender only", () => {
		const [trusted, other] = roll.queue([lender("Asha", { isTrustedLender: true }), lender("Bela")]).groups[0]
			.rows;

		expect(trusted).toEqual({
			userId: "asha",
			person: { firstName: "Asha" },
			name: "Asha K.",
			line: "2 listed tools",
			status: "Trusted",
		});
		expect(other.status).toBeNull();
	});

	it("says what the badge of a person changes and names its switch", () => {
		expect(roll.describeBadge("Asha K.")).toBe("Neighbors see these words beside every tool Asha K. lists.");
		expect(roll.switchName("Asha K.")).toBe("Trusted Lender: Asha K.");
		expect(roll.describeNoTools("Asha K.")).toBe("Asha K. has no listed tools.");
	});

	it.each([
		{ isTrustedLender: true, done: "Asha K. is now a Trusted Lender." },
		{ isTrustedLender: false, done: "Asha K. is no longer a Trusted Lender." },
	])("reports a change of the badge to $isTrustedLender", ({ isTrustedLender, done }) => {
		expect(roll.describeTrustChange({ name: "Asha K.", isTrustedLender })).toEqual({
			done,
			failed: "The Trusted Lender setting for Asha K. was not changed.",
		});
	});

	it("describes a listed tool by its category, condition and availability", () => {
		expect(roll.describeTool({ category: "garden", condition: "fair", isOnLoan: false })).toEqual({
			facts: "Garden, fair",
			availability: "Available",
		});
		expect(roll.describeTool({ category: "power-tools", condition: "new", isOnLoan: true })).toEqual({
			facts: "Power tools, new",
			availability: "On loan",
		});
	});
});

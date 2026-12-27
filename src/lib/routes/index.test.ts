import { describe, expect, it } from "vitest";
import type { Id } from "../../../convex/_generated/dataModel";
import { paths } from "./index";

const toolId = "abc" as Id<"tools">;
const loanId = "def" as Id<"loans">;
const userId = "ghi" as Id<"users">;

const address = (pathname: string, query = "") => ({ pathname, searchParams: new URLSearchParams(query) });

describe("paths builders", () => {
	it("puts the id under its section", () => {
		expect(paths.tool(toolId)).toBe("/tools/abc");
		expect(paths.listing(toolId)).toBe("/listings/abc");
		expect(paths.request(loanId)).toBe("/requests/def");
		expect(paths.incomingLoan(loanId)).toBe("/incoming/def");
		expect(paths.adminListing(toolId)).toBe("/admin/listings/abc");
		expect(paths.adminLender(userId)).toBe("/admin/lenders/ghi");
	});

	it("holds the category of the list in the query", () => {
		expect(paths.tools()).toBe("/tools");
		expect(paths.tools({ category: undefined })).toBe("/tools");
		expect(paths.tools({ category: "hand-tools" })).toBe("/tools?category=hand-tools");
	});

	it("starts a new listing in a category", () => {
		expect(paths.newListing({ category: "garden" })).toBe("/listings/new?category=garden");
		expect(paths.newListing({ category: "power-tools" })).toBe("/listings/new?category=power-tools");
	});

	it("keeps the category or the chosen days on the path of a tool", () => {
		expect(paths.tool(toolId, { category: "garden" })).toBe("/tools/abc?category=garden");
		expect(paths.tool(toolId, { range: { startDate: "2027-01-02", endDate: "2027-01-03" } })).toBe(
			"/tools/abc?startDate=2027-01-02&endDate=2027-01-03",
		);
	});
});

describe("paths.isCurrent", () => {
	it("counts the page itself and every page below it", () => {
		expect(paths.isCurrent("/tools", address("/tools"))).toBe(true);
		expect(paths.isCurrent("/tools", address("/tools/abc", "category=garden"))).toBe(true);
		expect(paths.isCurrent("/tools", address("/tools-old"))).toBe(false);
		expect(paths.isCurrent("/tools/abc", address("/tools"))).toBe(false);
	});

	it("asks for every query parameter the link holds", () => {
		const garden = paths.tools({ category: "garden" });

		expect(paths.isCurrent(garden, address("/tools", "category=garden"))).toBe(true);
		expect(paths.isCurrent(garden, address("/tools/abc", "category=garden"))).toBe(true);
		expect(paths.isCurrent(garden, address("/tools", "category=kitchen"))).toBe(false);
		expect(paths.isCurrent(garden, address("/tools"))).toBe(false);
	});
});

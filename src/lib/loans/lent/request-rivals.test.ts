import { describe, expect, it } from "vitest";
import type { IncomingLoan } from "../../../../shared/types";
import { makeIncomingLoan } from "../test-loans";
import { RequestRivals } from "./request-rivals";

describe("RequestRivals", () => {
	const rivals = new RequestRivals();
	const request = (id: string, startDate: string, endDate: string) =>
		makeIncomingLoan(id, { startDate, endDate });
	const first = request("first", "2027-01-10", "2027-01-12");
	const second = request("second", "2027-01-12", "2027-01-14");
	const third = request("third", "2027-01-14", "2027-01-16");
	const apart = request("apart", "2027-01-20", "2027-01-21");
	const ids = (groups: IncomingLoan[][]) => groups.map((group) => group.map(({ loanId }) => loanId));

	it("groups two that share a day, the opened one first", () => {
		const loans = [second, first];

		expect(ids(rivals.groups(first, { loans }))).toEqual([["first", "second"]]);
		expect(ids(rivals.groups(second, { loans }))).toEqual([["second", "first"]]);
	});

	it("links a chain whose ends share no day", () => {
		const loans = [third, first, second];

		expect(ids(rivals.groups(second, { loans }))).toEqual([["second", "first", "third"]]);
	});

	it("keeps a request that shares no day apart, the opened group first", () => {
		const loans = [first, second, apart];

		expect(ids(rivals.groups(apart, { loans }))).toEqual([["apart"], ["first", "second"]]);
		expect(ids(rivals.groups(first, { loans }))).toEqual([["first", "second"], ["apart"]]);
	});

	it("leaves out other tools and loans that do not wait", () => {
		const loans = [
			first,
			makeIncomingLoan("other-tool", { tool: "Saw" }),
			makeIncomingLoan("approved", { status: "approved" }),
		];

		expect(ids(rivals.groups(first, { loans }))).toEqual([["first"]]);
		expect(rivals.after(first, { loans })).toBeNull();
	});

	it("has no request to answer next when there is no other", () => {
		expect(rivals.after(first, { loans: [first] })).toBeNull();
	});

	it("goes on with the request that stands next to the declined one", () => {
		expect(rivals.after(first, { loans: [first, second] })?.loanId).toBe("second");
		expect(rivals.after(apart, { loans: [first, apart] })?.loanId).toBe("first");
		expect(rivals.after(second, { loans: [first, second, third] })?.loanId).toBe("first");
	});

	it("still finds the next one once the list shows the request declined", () => {
		const loans = [{ ...first, status: "declined" as const }, second];

		expect(rivals.after(first, { loans })?.loanId).toBe("second");
	});

	it("finds the days two requests share", () => {
		const shared = { startDate: "2027-01-12", endDate: "2027-01-12" };

		expect(rivals.sharedDays(first, second)).toEqual(shared);
		expect(rivals.sharedDays(second, first)).toEqual(shared);
	});

	it("starts the strip of a group over two weeks the day before the first shared day", () => {
		const long = request("long", "2027-01-10", "2027-01-16");
		const fits = request("fits", "2027-01-16", "2027-01-23");
		const over = request("over", "2027-01-16", "2027-01-24");

		expect(rivals.stripStart([long])).toBeUndefined();
		expect(rivals.stripStart([long, fits])).toBeUndefined();
		expect(rivals.stripStart([over, long])).toBe("2027-01-15");
	});
});

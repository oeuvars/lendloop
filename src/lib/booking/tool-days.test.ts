import { describe, expect, it } from "vitest";
import { ToolDays } from "./tool-days";

// A Wednesday. The last day a loan can start is 2027-05-02.
const days = new ToolDays({
	today: "2027-03-03",
	bookedRanges: [{ startDate: "2027-03-10", endDate: "2027-03-12" }],
});

const day = (date: string) => ({ startDate: date, endDate: date });

describe("ToolDays.canChoose", () => {
	it("starts a range from today to the last day of the lead time", () => {
		expect(days.canChoose("2027-03-02", {})).toBe(false);
		expect(days.canChoose("2027-03-03", {})).toBe(true);
		expect(days.canChoose("2027-05-02", {})).toBe(true);
		expect(days.canChoose("2027-05-03", {})).toBe(false);
	});

	it("starts no range on a booked day", () => {
		expect(days.canChoose("2027-03-09", {})).toBe(true);
		expect(days.canChoose("2027-03-10", {})).toBe(false);
		expect(days.canChoose("2027-03-12", {})).toBe(false);
		expect(days.canChoose("2027-03-13", {})).toBe(true);
	});

	it("lets a range end after the lead time, at most 14 days long", () => {
		const range = day("2027-05-02");

		expect(days.canChoose("2027-05-15", { range })).toBe(true);
		expect(days.canChoose("2027-05-16", { range })).toBe(false);
	});

	it("ends nothing from a day that can no longer start a loan", () => {
		expect(days.canChoose("2027-05-10", { range: day("2027-05-03") })).toBe(false);
	});
});

describe("ToolDays.rangeAfter", () => {
	it("starts with a range of one day", () => {
		expect(days.rangeAfter("2027-03-15", {})).toEqual(day("2027-03-15"));
	});

	it("extends an open range up to the longest one", () => {
		const range = day("2027-03-15");

		expect(days.rangeAfter("2027-03-28", { range })).toEqual({
			startDate: "2027-03-15",
			endDate: "2027-03-28",
		});
		expect(days.rangeAfter("2027-03-29", { range })).toEqual(day("2027-03-29"));
	});

	it("does not run a range across a booked day", () => {
		const range = day("2027-03-08");

		expect(days.rangeAfter("2027-03-09", { range })).toEqual({
			startDate: "2027-03-08",
			endDate: "2027-03-09",
		});
		expect(days.rangeAfter("2027-03-13", { range })).toEqual(day("2027-03-13"));
	});

	it("clears the open day when it is chosen again", () => {
		expect(days.rangeAfter("2027-03-15", { range: day("2027-03-15") })).toBeUndefined();
	});

	it("replaces a complete range", () => {
		const range = { startDate: "2027-03-15", endDate: "2027-03-17" };

		expect(days.rangeAfter("2027-03-16", { range })).toEqual(day("2027-03-16"));
		expect(days.rangeAfter("2027-03-18", { range })).toEqual(day("2027-03-18"));
	});

	it("starts again on a day before the open one", () => {
		expect(days.rangeAfter("2027-03-14", { range: day("2027-03-15") })).toEqual(day("2027-03-14"));
	});

	it("leaves the range as it is for a day that cannot be chosen", () => {
		const range = day("2027-03-15");

		expect(days.rangeAfter("2027-03-11", { range })).toEqual(range);
		expect(days.rangeAfter("2027-03-02", { range })).toEqual(range);
	});
});

describe("ToolDays.canExtend", () => {
	it("needs one day with a free day after it", () => {
		expect(days.canExtend(day("2027-03-08"))).toBe(true);
		expect(days.canExtend(day("2027-03-09"))).toBe(false);
		expect(days.canExtend({ startDate: "2027-03-15", endDate: "2027-03-16" })).toBe(false);
		expect(days.canExtend(undefined)).toBe(false);
	});
});

describe("ToolDays.stateOf", () => {
	it("closes a day before today, booked or not", () => {
		const before = new ToolDays({
			today: "2027-03-11",
			bookedRanges: [{ startDate: "2027-03-10", endDate: "2027-03-12" }],
		});

		expect(before.stateOf("2027-03-10", {})).toBe("closed");
		expect(before.stateOf("2027-03-11", {})).toBe("booked");
	});

	it("closes a day too far ahead until the open range can end on it", () => {
		expect(days.stateOf("2027-05-02", {})).toBe("open");
		expect(days.stateOf("2027-05-03", {})).toBe("closed");
		expect(days.stateOf("2027-05-03", { range: day("2027-05-02") })).toBe("open");
	});
});

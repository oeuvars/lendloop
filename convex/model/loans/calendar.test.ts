import { afterEach, describe, expect, it, vi } from "vitest";
import { Calendar } from "./calendar";

const kolkata = new Calendar({ timeZone: "Asia/Kolkata" });
const newYork = new Calendar({ timeZone: "America/New_York" });

/** Freezes the clock at an ISO instant. */
function freeze(instant: string): void {
	vi.useFakeTimers();
	vi.setSystemTime(new Date(instant));
}

afterEach(() => {
	vi.useRealTimers();
});

describe("today", () => {
	it.each([
		["2027-01-04T00:00:00Z", "2027-01-04"],
		["2027-01-04T18:29:59.999Z", "2027-01-04"],
		["2027-01-04T18:30:00Z", "2027-01-05"],
		["2027-12-31T18:30:00Z", "2028-01-01"],
	])("in Asia/Kolkata at %s is %s", (instant, date) => {
		freeze(instant);
		expect(kolkata.today()).toBe(date);
	});

	it.each([
		// Spring forward on 2027-03-14: the midnight before is UTC-5, the one after UTC-4.
		["2027-03-14T04:59:59Z", "2027-03-13"],
		["2027-03-14T05:00:00Z", "2027-03-14"],
		["2027-03-15T03:59:59Z", "2027-03-14"],
		["2027-03-15T04:00:00Z", "2027-03-15"],
		// Fall back on 2027-11-07: the midnight before is UTC-4, the one after UTC-5.
		["2027-11-07T03:59:59Z", "2027-11-06"],
		["2027-11-07T04:00:00Z", "2027-11-07"],
		["2027-11-08T04:59:59Z", "2027-11-07"],
		["2027-11-08T05:00:00Z", "2027-11-08"],
	])("in America/New_York at %s is %s", (instant, date) => {
		freeze(instant);
		expect(newYork.today()).toBe(date);
	});

	it("reads a timestamp in the zone it was built with", () => {
		const instant = Date.parse("2027-01-04T20:00:00Z");
		expect(kolkata.dateOf(instant)).toBe("2027-01-05");
		expect(newYork.dateOf(instant)).toBe("2027-01-04");
	});
});

describe("isValid", () => {
	it.each(["2027-01-01", "2027-12-31", "2028-02-29", "2000-02-29"])("accepts %s", (date) => {
		expect(kolkata.isValid(date)).toBe(true);
	});

	it.each([
		"2027-02-29",
		"2027-02-30",
		"2100-02-29",
		"2027-04-31",
		"2027-13-01",
		"2027-00-10",
		"2027-01-00",
		"2027-1-05",
		"27-01-05",
		"2027/01/05",
		" 2027-01-05",
		"2027-01-05 ",
		"2027-01-05T00:00:00Z",
		"tomorrow",
		"",
	])("refuses %j", (date) => {
		expect(kolkata.isValid(date)).toBe(false);
	});
});

describe("date arithmetic", () => {
	it("passes through a leap day", () => {
		expect(kolkata.addDays("2028-02-28", 1)).toBe("2028-02-29");
		expect(kolkata.addDays("2028-02-28", 2)).toBe("2028-03-01");
		expect(kolkata.daysBetween({ from: "2028-02-28", to: "2028-03-01" })).toBe(2);
		expect(kolkata.daysBetween({ from: "2027-02-28", to: "2027-03-01" })).toBe(1);
	});

	it("moves backwards across a year end", () => {
		expect(kolkata.addDays("2027-01-01", -1)).toBe("2026-12-31");
		expect(kolkata.daysBetween({ from: "2027-01-01", to: "2026-12-31" })).toBe(-1);
	});

	it.each([
		["2027-03-13", "2027-03-14", "2027-03-15"],
		["2027-11-06", "2027-11-07", "2027-11-08"],
	])("counts whole days from %s across the transition on %s", (before, transition, after) => {
		expect(newYork.addDays(before, 1)).toBe(transition);
		expect(newYork.addDays(transition, 1)).toBe(after);
		expect(newYork.daysBetween({ from: before, to: after })).toBe(2);
		expect(newYork.daysBetween({ from: before, to: transition })).toBe(1);
		expect(newYork.daysBetween({ from: transition, to: after })).toBe(1);
	});
});

describe("overlaps", () => {
	const range = { startDate: "2027-01-10", endDate: "2027-01-14" };

	it.each([
		["the same days", "2027-01-10", "2027-01-14", true],
		["touching at its start", "2027-01-07", "2027-01-10", true],
		["touching at its end", "2027-01-14", "2027-01-18", true],
		["contained in it", "2027-01-11", "2027-01-12", true],
		["containing it", "2027-01-01", "2027-01-31", true],
		["ending the day before", "2027-01-07", "2027-01-09", false],
		["starting the day after", "2027-01-15", "2027-01-18", false],
		["far later", "2027-03-01", "2027-03-02", false],
	])("with a range %s", (_, startDate, endDate, expected) => {
		const other = { startDate, endDate };
		expect(kolkata.overlaps({ range, with: other })).toBe(expected);
		expect(kolkata.overlaps({ range: other, with: range })).toBe(expected);
	});
});

describe("loans against today", () => {
	// 2027-01-10 in Asia/Kolkata.
	const noon = "2027-01-10T06:30:00Z";

	it("holds every day up to today once a loan is overdue", () => {
		freeze(noon);
		expect(kolkata.occupied({ startDate: "2027-01-01", endDate: "2027-01-05" })).toEqual({
			startDate: "2027-01-01",
			endDate: "2027-01-10",
		});
	});

	it("leaves a current or future range as it is", () => {
		freeze(noon);
		for (const range of [
			{ startDate: "2027-01-08", endDate: "2027-01-10" },
			{ startDate: "2027-01-20", endDate: "2027-01-22" },
		]) {
			expect(kolkata.occupied(range)).toEqual(range);
		}
	});

	it.each([
		["approved", "2027-01-11", false, 0],
		["approved", "2027-01-10", false, 0],
		["approved", "2027-01-09", true, 1],
		["approved", "2026-12-31", true, 10],
		["requested", "2027-01-01", false, 0],
		["returned", "2027-01-01", false, 0],
		["cancelled", "2027-01-01", false, 0],
	] as const)("a %s loan ending %s", (status, endDate, isOverdue, daysOverdue) => {
		freeze(noon);
		expect(kolkata.isOverdue({ status, endDate })).toBe(isOverdue);
		expect(kolkata.daysOverdue({ status, endDate })).toBe(daysOverdue);
	});
});

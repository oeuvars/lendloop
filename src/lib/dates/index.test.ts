import { describe, expect, it } from "vitest";
import { LoanDates } from "./index";

describe("LoanDates", () => {
	const dates = new LoanDates();

	it.each([
		["2027-01-04", "2027-01-04", "4 Jan 2027"],
		["2027-01-04", "2027-01-06", "4 to 6 Jan 2027"],
		["2027-01-30", "2027-02-02", "30 Jan to 2 Feb 2027"],
		["2026-12-30", "2027-01-02", "30 Dec 2026 to 2 Jan 2027"],
		["2027-01-04", "2028-01-06", "4 Jan 2027 to 6 Jan 2028"],
		["2027-09-01", "2027-09-03", "1 to 3 Sep 2027"],
	])("writes %s through %s as %s", (startDate, endDate, words) => {
		expect(dates.describeRange({ startDate, endDate })).toBe(words);
	});

	const now = Date.parse("2027-01-10T12:00:00Z");
	const minute = 60_000;
	const hour = 60 * minute;
	const day = 24 * hour;

	it.each([
		[0, "just now"],
		[minute - 1, "just now"],
		[minute, "1 minute ago"],
		[5 * minute, "5 minutes ago"],
		[hour - 1, "59 minutes ago"],
		[hour, "1 hour ago"],
		[2 * hour, "2 hours ago"],
		[day - 1, "23 hours ago"],
		[day, "1 day ago"],
		[2 * day, "2 days ago"],
		[400 * day, "400 days ago"],
	])("calls a moment %i ms old %s", (elapsed, words) => {
		expect(dates.describeAge({ at: now - elapsed, now })).toBe(words);
	});

	it("never reports a negative age when the clocks differ", () => {
		expect(dates.describeAge({ at: now + 5 * minute, now })).toBe("just now");
	});
});

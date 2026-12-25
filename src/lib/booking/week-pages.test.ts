import { describe, expect, it } from "vitest";
import { WeekPages } from "./week-pages";

// A Wednesday. The last day a loan can reach is Saturday 2027-05-15.
const weeks = new WeekPages({ today: "2027-03-03" });

describe("WeekPages", () => {
	it("starts with the week of today, Monday first", () => {
		expect(weeks.mondaysOn(0)).toEqual([
			"2027-03-01",
			"2027-03-08",
			"2027-03-15",
			"2027-03-22",
			"2027-03-29",
		]);
		expect(new WeekPages({ today: "2027-03-01" }).mondaysOn(0)[0]).toBe("2027-03-01");
		expect(new WeekPages({ today: "2027-03-07" }).mondaysOn(0)[0]).toBe("2027-03-01");
	});

	it("ends the last page with the week of the last day a loan can reach", () => {
		expect(weeks.pageCount).toBe(3);
		expect(weeks.mondaysOn(1)[4]).toBe("2027-05-03");
		expect(weeks.mondaysOn(2)).toEqual([
			"2027-04-12",
			"2027-04-19",
			"2027-04-26",
			"2027-05-03",
			"2027-05-10",
		]);
	});

	it("lists every day of a page in order", () => {
		const days = weeks.daysOn(0);

		expect(days).toHaveLength(35);
		expect(days.slice(0, 2)).toEqual(["2027-03-01", "2027-03-02"]);
		expect(days.slice(6, 8)).toEqual(["2027-03-07", "2027-03-08"]);
		expect(days[34]).toBe("2027-04-04");
	});

	it("holds the days of its weeks only", () => {
		expect(weeks.holds("2027-02-28")).toBe(false);
		expect(weeks.holds("2027-03-01")).toBe(true);
		expect(weeks.holds("2027-05-16")).toBe(true);
		expect(weeks.holds("2027-05-17")).toBe(false);
	});

	it("finds the page of a day", () => {
		expect(weeks.pageOf("2027-04-04")).toBe(0);
		expect(weeks.pageOf("2027-04-05")).toBe(1);
		expect(weeks.pageOf("2027-05-09")).toBe(1);
		expect(weeks.pageOf("2027-05-10")).toBe(2);
	});

	it("stays on a preferred page that shows the day", () => {
		expect(weeks.pageOf("2027-04-12")).toBe(1);
		expect(weeks.pageOf("2027-04-12", { preferred: 2 })).toBe(2);
		expect(weeks.pageOf("2027-04-05", { preferred: 2 })).toBe(1);
	});

	it("gives a day outside every page to the nearest one", () => {
		expect(weeks.pageOf("2027-02-01")).toBe(0);
		expect(weeks.pageOf("2027-06-01")).toBe(2);
	});

	it("keeps the week row and the weekday on another page", () => {
		expect(weeks.samePlace("2027-03-10", { from: 0, to: 1 })).toBe("2027-04-14");
		expect(weeks.samePlace("2027-04-14", { from: 1, to: 2 })).toBe("2027-04-21");
		expect(weeks.samePlace("2027-04-21", { from: 2, to: 1 })).toBe("2027-04-14");
	});
});

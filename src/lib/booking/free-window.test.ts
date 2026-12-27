import { describe, expect, it } from "vitest";
import { LoanDates } from "@/lib/dates";
import { FreeWindow } from "./free-window";

describe("FreeWindow", () => {
	const freeWindow = new FreeWindow();
	const datesAt = (date: string) => new LoanDates().at(Date.parse(`${date}T06:30:00Z`));

	it("returns fourteen consecutive days starting from today", () => {
		const days = freeWindow.daysFrom("2026-12-27");

		expect(days).toHaveLength(14);
		expect(days[0]).toBe("2026-12-27");
		expect(days[13]).toBe("2027-01-09");
	});

	it.each([
		["2026-12-27", { startDate: "2027-01-02", endDate: "2027-01-03" }], // Sunday -> next weekend
		["2026-12-28", { startDate: "2027-01-02", endDate: "2027-01-03" }], // Monday
		["2027-01-01", { startDate: "2027-01-02", endDate: "2027-01-03" }], // Friday
		["2027-01-02", { startDate: "2027-01-02", endDate: "2027-01-03" }], // Saturday -> today and tomorrow
	])("picks the coming weekend from %s", (today, expected) => {
		expect(freeWindow.comingWeekend(today)).toEqual(expected);
	});

	it("extends a single-day selection forward and otherwise restarts on the clicked day", () => {
		const today = "2026-12-27";
		const weekend = { startDate: "2027-01-02", endDate: "2027-01-03" };

		expect(freeWindow.rangeAfter("2026-12-30", { range: weekend, today })).toEqual({
			startDate: "2026-12-30",
			endDate: "2026-12-30",
		});
		expect(
			freeWindow.rangeAfter("2027-01-01", {
				range: { startDate: "2026-12-30", endDate: "2026-12-30" },
				today,
			}),
		).toEqual({ startDate: "2026-12-30", endDate: "2027-01-01" });
		expect(
			freeWindow.rangeAfter("2026-12-28", {
				range: { startDate: "2026-12-30", endDate: "2026-12-30" },
				today,
			}),
		).toEqual({ startDate: "2026-12-28", endDate: "2026-12-28" });
	});

	it("parses valid query ranges and ignores bad ones", () => {
		expect(freeWindow.rangeFromParams("2027-01-02", "2027-01-03")).toEqual({
			startDate: "2027-01-02",
			endDate: "2027-01-03",
		});
		expect(freeWindow.rangeFromParams("2027-02-30", "2027-03-01")).toBeUndefined();
		expect(freeWindow.rangeFromParams("2027-01-04", "2027-01-02")).toBeUndefined();
		expect(freeWindow.rangeFromParams("2027-01-02", null)).toBeUndefined();
	});

	it("labels today, the first of a month, and other days", () => {
		const dates = datesAt("2026-12-27");

		expect(freeWindow.dayLabel("2026-12-27", { dates })).toBe("Today");
		expect(freeWindow.dayLabel("2026-12-28", { dates })).toBe("Mon");
		expect(freeWindow.dayLabel("2027-01-01", { dates })).toBe("Jan");
		expect(freeWindow.dayLabel("2027-01-02", { dates })).toBe("Sat");
	});

	it("writes the free-tools heading for empty, single, weekend, and longer ranges", () => {
		const dates = datesAt("2026-12-27");

		expect(
			freeWindow.heading({
				count: 16,
				isComplete: true,
				range: { startDate: "2027-01-02", endDate: "2027-01-03" },
				dates,
			}),
		).toBe("16 tools are free on Saturday and Sunday");
		expect(
			freeWindow.heading({
				count: 1,
				isComplete: true,
				range: { startDate: "2026-12-27", endDate: "2026-12-27" },
				dates,
			}),
		).toBe("1 tool is free today");
		expect(
			freeWindow.heading({
				count: 60,
				isComplete: false,
				range: { startDate: "2026-12-27", endDate: "2026-12-28" },
				dates,
			}),
		).toBe("60+ tools are free today and tomorrow");
		expect(
			freeWindow.heading({
				count: 0,
				isComplete: true,
				range: { startDate: "2026-12-29", endDate: "2026-12-31" },
				dates,
			}),
		).toBe("No tools are free from 29 to 31\u00a0December");
	});
});

import { describe, expect, it } from "vitest";
import { loanDates } from "@/lib/dates";
import type { Id } from "../../../convex/_generated/dataModel";
import type { DatedLoan } from "./types";
import { WeekBars } from "./week-bars";

// Noon on Wednesday 2027-03-03 in the community.
const dates = loanDates.at(Date.UTC(2027, 2, 3, 6, 30));
const { today } = dates;
const monday = "2027-03-08";
const weekBars = new WeekBars();

function loan({
	startDate,
	endDate,
	status = "approved",
	isOverdue = false,
}: Pick<DatedLoan, "startDate" | "endDate"> & Partial<Pick<DatedLoan, "status" | "isOverdue">>): DatedLoan {
	return {
		loanId: startDate as Id<"loans">,
		startDate,
		endDate,
		status,
		isOverdue,
		daysOverdue: isOverdue ? 2 : 0,
	};
}

describe("WeekBars.of", () => {
	it("draws the booked ranges that reach into the week, named on every piece", () => {
		const bars = weekBars.of({
			monday,
			dates,
			loans: [],
			bookedRanges: [
				{ startDate: "2027-03-05", endDate: "2027-03-08" },
				{ startDate: "2027-03-14", endDate: "2027-03-16" },
				{ startDate: "2027-03-15", endDate: "2027-03-17" },
			],
		});

		expect(bars.map(({ startDate, state, label }) => [startDate, state, label])).toEqual([
			["2027-03-05", "booked", "Booked"],
			["2027-03-14", "booked", "Booked"],
		]);
	});

	it("says You where a request starts, and its length where it goes on", () => {
		const loans = [loan({ startDate: "2027-03-12", endDate: "2027-03-17", status: "requested" })];

		const first = weekBars.of({ monday, dates, loans, bookedRanges: [] });
		const second = weekBars.of({ monday: "2027-03-15", dates, loans, bookedRanges: [] });

		expect(first).toEqual([expect.objectContaining({ state: "asks", label: "You" })]);
		expect(first[0].note).toBeUndefined();
		expect(second).toEqual([expect.objectContaining({ state: "asks", note: "6 days" })]);
		expect(second[0].label).toBeUndefined();
	});

	it("draws the chosen range as asked for", () => {
		const range = { startDate: "2027-03-09", endDate: "2027-03-10" };

		expect(weekBars.of({ monday, dates, loans: [], bookedRanges: [], range })).toEqual([
			{ ...range, id: "chosen", state: "asks", label: "You" },
		]);
	});

	it("draws an approved loan in place of the booked range it shares a day with", () => {
		const bars = weekBars.of({
			monday,
			dates,
			loans: [loan({ startDate: "2027-03-09", endDate: "2027-03-10" })],
			bookedRanges: [
				{ startDate: "2027-03-09", endDate: "2027-03-10" },
				{ startDate: "2027-03-11", endDate: "2027-03-12" },
			],
		});

		expect(bars.map(({ startDate, state }) => [startDate, state])).toEqual([
			["2027-03-11", "booked"],
			["2027-03-09", "approved"],
		]);
	});

	it("draws a late loan up to today in place of its booked days", () => {
		const bars = weekBars.of({
			monday: "2027-03-01",
			dates,
			loans: [loan({ startDate: "2027-02-26", endDate: "2027-03-01", isOverdue: true })],
			bookedRanges: [{ startDate: "2027-02-26", endDate: today }],
		});

		expect(bars.map(({ startDate, endDate, state }) => [startDate, endDate, state])).toEqual([
			["2027-02-26", "2027-03-01", "out"],
			["2027-03-02", today, "late"],
		]);
	});

	it("draws nothing for a closed loan", () => {
		const loans = [loan({ startDate: "2027-03-09", endDate: "2027-03-10", status: "cancelled" })];

		expect(weekBars.of({ monday, dates, loans, bookedRanges: [] })).toEqual([]);
	});
});

describe("WeekBars.heldDays", () => {
	it("takes the approved loans only, and runs a late one to today", () => {
		const loans = [
			loan({ startDate: "2027-02-26", endDate: "2027-03-01", isOverdue: true }),
			loan({ startDate: "2027-03-20", endDate: "2027-03-21" }),
			loan({ startDate: "2027-03-25", endDate: "2027-03-26", status: "requested" }),
		];

		expect(weekBars.heldDays({ loans, today })).toEqual([
			{ startDate: "2027-02-26", endDate: today },
			{ startDate: "2027-03-20", endDate: "2027-03-21" },
		]);
	});
});

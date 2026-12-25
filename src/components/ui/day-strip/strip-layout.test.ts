import { describe, expect, it } from "vitest";
import { StripLayout } from "./strip-layout";
import type { LoanBarState, StripBar } from "./types";

const today = "2026-12-25";

const bar = (id: string, startDate: string, endDate: string, state: LoanBarState = "asks"): StripBar => ({
	id,
	startDate,
	endDate,
	state,
});

/** Each bar as [id, column, span, line, continuesBefore, continuesAfter]. */
const placed = (row: StripLayout) =>
	row.bars.map(({ bar: { id }, column, span, line, continuesBefore, continuesAfter }) => [
		id,
		column,
		span,
		line,
		continuesBefore,
		continuesAfter,
	]);

describe("StripLayout days", () => {
	it.each([
		// One day, then six.
		["2027-01-04", "2027-01-04", "2027-01-03", 7],
		["2026-12-22", "2026-12-27", "2026-12-21", 7],
		// Seven days, then eight.
		["2026-12-22", "2026-12-28", "2026-12-22", 7],
		["2026-12-22", "2026-12-29", "2026-12-22", 14],
		// Fourteen, fifteen and forty.
		["2026-12-15", "2026-12-28", "2026-12-15", 14],
		["2026-12-15", "2026-12-29", "2026-12-17", 14],
		["2026-11-20", "2026-12-29", "2026-12-17", 14],
		// New Year and a leap day.
		["2026-12-30", "2027-01-02", "2026-12-29", 7],
		["2028-02-28", "2028-03-01", "2028-02-27", 7],
	])("shows a loan of %s to %s from %s on %i days", (startDate, endDate, firstShown, dayCount) => {
		const row = new StripLayout({ today, bars: [bar("loan", startDate, endDate)] });

		expect([row.startDate, row.dayCount]).toEqual([firstShown, dayCount]);
		expect(row.days).toHaveLength(dayCount);
	});

	it("writes out the days across New Year", () => {
		const row = new StripLayout({ today, bars: [bar("loan", "2026-12-30", "2027-01-02")] });

		expect(row.days).toEqual([
			"2026-12-29",
			"2026-12-30",
			"2026-12-31",
			"2027-01-01",
			"2027-01-02",
			"2027-01-03",
			"2027-01-04",
		]);
	});

	it("starts today without bars", () => {
		const row = new StripLayout({ today, bars: [] });

		expect([row.startDate, row.dayCount, row.lineCount, row.height]).toEqual([today, 7, 0, 156]);
	});

	it("takes the days it is told to", () => {
		const row = new StripLayout({
			today,
			bars: [bar("loan", "2027-01-09", "2027-01-10")],
			startDate: "2027-01-05",
			dayCount: 7,
		});

		expect(placed(row)).toEqual([["loan", 4, 2, 0, false, false]]);
	});

	it("keeps a note after the last bar in view", () => {
		const row = new StripLayout({
			today,
			bars: [bar("loan", "2026-12-19", "2026-12-21", "out"), bar("late", "2026-12-22", today, "late")],
			notes: [{ date: "2026-12-26", text: "Next" }],
		});

		expect([row.startDate, row.dayCount]).toEqual(["2026-12-19", 14]);
		expect(row.notes.map(({ column }) => column)).toEqual([7]);
	});
});

describe("StripLayout bars", () => {
	it("stacks two requests and marks the days they share", () => {
		const row = new StripLayout({
			today,
			bars: [bar("first", "2026-12-28", "2026-12-30"), bar("second", "2026-12-29", "2027-01-01")],
		});

		expect(row.startDate).toBe("2026-12-27");
		expect(placed(row)).toEqual([
			["first", 1, 3, 0, false, false],
			["second", 2, 4, 1, false, false],
		]);
		expect(row.bars.map(({ top }) => top)).toEqual([56, 102]);
		expect(row.sharedDays).toEqual([{ column: 2, span: 2 }]);
		expect(row.height).toBe(156);
	});

	it("marks each run of shared days and adds a line for each further bar", () => {
		const row = new StripLayout({
			today,
			bars: [
				bar("long", "2026-12-27", "2027-01-02"),
				bar("early", "2026-12-28", "2026-12-28"),
				bar("late-in-week", "2026-12-31", "2027-01-01"),
				bar("across", "2026-12-28", "2027-01-01"),
			],
			startDate: "2026-12-27",
		});

		expect(row.bars.map(({ line }) => line).sort()).toEqual([0, 1, 1, 2]);
		expect(row.sharedDays).toEqual([{ column: 1, span: 5 }]);
		expect(row.height).toBe(202);
	});

	it("shares no days between a request and a loan", () => {
		const row = new StripLayout({
			today,
			bars: [
				bar("asks", "2026-12-28", "2026-12-30"),
				bar("approved", "2026-12-29", "2026-12-31", "approved"),
			],
		});

		expect(row.sharedDays).toEqual([]);
	});

	it("joins the late days to their loan and keeps the reminders beside the label", () => {
		const row = new StripLayout({
			today,
			bars: [bar("loan", "2026-12-15", "2026-12-21", "out"), bar("late", "2026-12-22", today, "late")],
			notes: [
				{ date: "2026-12-22", text: "Sent" },
				{ date: "2026-12-24", text: "Sent" },
				{ date: "2026-12-26", text: "Next", isQuiet: true },
			],
		});

		expect([row.startDate, row.dayCount]).toEqual(["2026-12-15", 14]);
		expect(placed(row)).toEqual([
			["loan", 0, 7, 0, false, true],
			["late", 7, 4, 0, true, false],
		]);
		expect(row.bars.map(({ top, meetsPrevious }) => [top, meetsPrevious])).toEqual([
			[52, false],
			[52, false],
		]);
		expect(row.notes.map(({ column }) => column)).toEqual([7, 9, 11]);
		expect([row.noteLabelColumn, row.notesTop, row.height]).toEqual([0, 112, 156]);
	});

	it("moves the label of the notes off the days that have one", () => {
		const row = new StripLayout({
			today,
			bars: [bar("loan", "2026-12-01", "2026-12-11", "out"), bar("late", "2026-12-12", today, "late")],
			notes: [
				{ date: "2026-12-12", text: "Sent" },
				{ date: "2026-12-14", text: "Sent" },
				{ date: "2026-12-16", text: "Sent" },
			],
		});

		expect(row.startDate).toBe("2026-12-13");
		expect(row.notes.map(({ column }) => column)).toEqual([1, 3]);
		expect(row.noteLabelColumn).toBe(4);
	});

	it("leaves the line of the late days free of the loan that follows", () => {
		const row = new StripLayout({
			today,
			bars: [
				bar("next", "2026-12-23", "2026-12-26", "approved"),
				bar("loan", "2026-12-18", "2026-12-21", "out"),
				bar("late", "2026-12-22", today, "late"),
			],
		});

		expect(row.bars.map(({ bar: { id }, line }) => [id, line])).toEqual([
			["next", 0],
			["loan", 1],
			["late", 1],
		]);
	});

	it("puts bars that meet on one line without joining them", () => {
		const row = new StripLayout({
			today,
			bars: [bar("first", "2026-12-28", "2026-12-29"), bar("second", "2026-12-30", "2026-12-31")],
		});

		expect(placed(row)).toEqual([
			["first", 1, 2, 0, false, false],
			["second", 3, 2, 0, false, false],
		]);
		expect(row.bars.map(({ meetsPrevious }) => meetsPrevious)).toEqual([false, true]);
		expect(row.height).toBe(124);
	});

	it("cuts a loan longer than the days shown", () => {
		const row = new StripLayout({ today, bars: [bar("loan", "2026-11-20", "2026-12-29", "out")] });

		expect(placed(row)).toEqual([["loan", 0, 13, 0, true, false]]);
	});

	it("drops a loan that ended before the days shown and still squares its late days", () => {
		const row = new StripLayout({
			today,
			bars: [bar("loan", "2026-11-20", "2026-11-25", "out"), bar("late", "2026-11-26", today, "late")],
		});

		expect(row.startDate).toBe("2026-12-13");
		expect(placed(row)).toEqual([["late", 0, 13, 0, true, false]]);
	});

	it("cuts at both edges of a week and stacks in the week's own measures", () => {
		const week = new StripLayout({
			today,
			bars: [
				bar("loan", "2026-12-20", "2026-12-28", "booked"),
				bar("other", "2026-12-23", "2026-12-23", "asks"),
				bar("gone", "2027-01-05", "2027-01-06", "booked"),
			],
			startDate: "2026-12-21",
			dayCount: 7,
			rowLayout: "week",
		});

		expect(placed(week)).toEqual([
			["loan", 0, 7, 0, true, true],
			["other", 2, 1, 1, false, false],
		]);
		expect(week.bars.map(({ top }) => top)).toEqual([40, 72]);
		expect(week.height).toBe(110);
	});
});

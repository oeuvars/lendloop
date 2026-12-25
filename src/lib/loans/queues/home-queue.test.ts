import { describe, expect, it } from "vitest";
import { DayPhrases } from "../day-phrases";
import { LoanPhases } from "../phases";
import { makeBorrowedLoan, makeDates, makeIncomingLoan, momentOn } from "../test-loans";
import type { LoanQueue } from "../types";
import { HomeQueue } from "./home-queue";
import { LoanRows } from "./loan-rows";

describe("HomeQueue", () => {
	const phases = new LoanPhases();
	const phrases = new DayPhrases();
	const home = new HomeQueue({ phases, phrases, rows: new LoanRows({ phases, phrases }) });
	const dates = makeDates();
	const out = { status: "approved", startDate: "2027-01-06" } as const;
	const booked = { status: "approved" } as const;

	const read = ({ groups }: LoanQueue) =>
		groups.map(({ title, rows }) => [
			title,
			rows.map(({ tool, line, status, tone }) => [tool.name, line, status, tone]),
		]);

	it("puts every open loan of both sides in its group, each in its order", () => {
		const queue = home.of({
			incoming: [
				makeIncomingLoan("asked", { startDate: "2027-01-14", endDate: "2027-01-16" }),
				makeIncomingLoan("booked-lent", { ...booked, tool: "Tape", endDate: "2027-01-11" }),
				makeIncomingLoan("out-lent", {
					...out,
					tool: "Torch",
					endDate: "2027-01-09",
					borrower: { firstName: "Lena", lastInitial: "M" },
				}),
				makeIncomingLoan("late-lent", {
					tool: "Sander",
					status: "approved",
					startDate: "2027-01-01",
					endDate: "2027-01-04",
					isOverdue: true,
					daysOverdue: 4,
					borrower: { firstName: "Hal", lastInitial: "V" },
				}),
				makeIncomingLoan("closed", { status: "returned" }),
			],
			borrowed: [
				makeBorrowedLoan("waiting", {
					tool: "Plane",
					startDate: "2027-01-18",
					endDate: "2027-01-20",
					lender: { firstName: "Hal", lastInitial: "V" },
				}),
				makeBorrowedLoan("booked-borrowed", {
					...booked,
					tool: "Stove",
					startDate: "2027-01-12",
					endDate: "2027-01-13",
				}),
				makeBorrowedLoan("out-borrowed", { ...out, tool: "Ramps", endDate: "2027-01-11" }),
				makeBorrowedLoan("late-borrowed", {
					tool: "Ladder",
					status: "approved",
					startDate: "2027-01-05",
					endDate: "2027-01-07",
					isOverdue: true,
					daysOverdue: 1,
					lender: { firstName: "Omar", lastInitial: "S" },
				}),
			],
			dates,
		});

		expect(read(queue)).toEqual([
			[
				"Late",
				[
					["Sander", "Hal V.", "4 days", "alert"],
					["Ladder", "Give back to Omar S.", "1 day", "alert"],
				],
			],
			["To answer", [["Drill", "Ada N.", "14 to 16\u00a0Jan", "normal"]]],
			[
				"Coming up",
				[
					["Torch", "Lena M. brings it back", "Sat\u00a09", "normal"],
					["Tape", "Ada N. picks it up", "Sun\u00a010", "normal"],
					["Ramps", "Give back to Ada N.", "Mon\u00a011", "normal"],
					["Stove", "Pick up from Ada N.", "Tue\u00a012", "normal"],
				],
			],
			["Waiting for a neighbor", [["Plane", "You asked Hal V.", "18 to 20\u00a0Jan", "normal"]]],
		]);
		expect(queue.ids).toEqual([
			"late-lent",
			"late-borrowed",
			"asked",
			"out-lent",
			"booked-lent",
			"out-borrowed",
			"booked-borrowed",
			"waiting",
		]);
	});

	it("shows one row for the requests of a tool, by the first day asked for", () => {
		const omar = { firstName: "Omar", lastInitial: "S" };
		const queue = home.of({
			incoming: [
				makeIncomingLoan("later-omar", { tool: "Socket set", startDate: "2027-01-12", borrower: omar }),
				makeIncomingLoan("lena", {
					tool: "Socket set",
					startDate: "2027-01-11",
					borrower: { firstName: "Lena", lastInitial: "M" },
				}),
				makeIncomingLoan("earlier-omar", {
					tool: "Socket set",
					startDate: "2027-01-12",
					requestedAt: momentOn("2027-01-05"),
					borrower: omar,
				}),
				makeIncomingLoan("auger", { tool: "Auger", startDate: "2027-01-11" }),
				makeIncomingLoan("drill", { startDate: "2027-01-10" }),
			],
			borrowed: [],
			dates,
		});

		expect(queue.groups[0].rows.map(({ tool, line }) => [tool.name, line])).toEqual([
			["Drill", "Ada N."],
			["Auger", "Ada N."],
			["Socket set", "Lena M., Omar S."],
		]);
		expect(queue.groups[0].rows[2]).toMatchObject({
			loanIds: ["lena", "earlier-omar", "later-omar"],
			status: "3 requests",
		});
		expect(queue.ids).toEqual(["drill", "auger", "lena", "earlier-omar", "later-omar"]);
	});

	it("keeps the id of a request once an earlier one for the same tool joins its row", () => {
		const queue = home.of({
			incoming: [
				makeIncomingLoan("lena", { startDate: "2027-01-12" }),
				makeIncomingLoan("omar", { startDate: "2027-01-10" }),
			],
			borrowed: [],
			dates,
		});

		expect(queue.groups[0].rows).toHaveLength(1);
		expect(queue.ids).toEqual(["omar", "lena"]);
	});

	it("lets the tool's name decide a tie", () => {
		const late = {
			status: "approved",
			startDate: "2027-01-01",
			endDate: "2027-01-06",
			isOverdue: true,
			daysOverdue: 2,
		} as const;
		const queue = home.of({
			incoming: [
				makeIncomingLoan("late-saw", { ...late, tool: "Saw" }),
				makeIncomingLoan("coming-saw", { ...booked, tool: "Saw" }),
			],
			borrowed: [
				makeBorrowedLoan("late-auger", { ...late, tool: "Auger" }),
				makeBorrowedLoan("coming-auger", { ...booked, tool: "Auger" }),
				makeBorrowedLoan("waiting-saw", { tool: "Saw" }),
				makeBorrowedLoan("waiting-auger", { tool: "Auger" }),
			],
			dates,
		});

		expect(queue.ids).toEqual([
			"late-auger",
			"late-saw",
			"coming-auger",
			"coming-saw",
			"waiting-auger",
			"waiting-saw",
		]);
	});

	it("says what will stand in each group when there is no loan to show", () => {
		const queue = home.of({
			incoming: [makeIncomingLoan("closed", { status: "declined" })],
			borrowed: [],
			dates,
		});

		expect(queue).toEqual({
			groups: [
				{
					title: "To answer",
					note: "When a neighbor asks to borrow one of your tools, you answer here.",
					rows: [],
				},
				{ title: "Coming up", note: "What to hand over and what to give back.", rows: [] },
				{
					title: "Waiting for a neighbor",
					note: "What you asked for, until the lender answers.",
					rows: [],
				},
			],
			ids: [],
		});
	});
});

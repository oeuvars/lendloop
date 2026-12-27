import { describe, expect, it } from "vitest";
import { DayPhrases } from "../day-phrases";
import { LoanPhases } from "../phases";
import { makeDates, makeIncomingLoan, momentOn } from "../test-loans";
import type { LoanQueue } from "../types";
import { IncomingQueue } from "./incoming-queue";
import { LoanRows } from "./loan-rows";

describe("IncomingQueue", () => {
	const phases = new LoanPhases();
	const incoming = new IncomingQueue({
		phases,
		rows: new LoanRows({ phases, phrases: new DayPhrases() }),
	});
	const dates = makeDates();
	const omar = { firstName: "Omar", lastInitial: "S" };

	const read = ({ groups }: LoanQueue) =>
		groups.map(({ title, rows }) => [
			title,
			rows.map(({ loanIds, line, status, tone }) => [loanIds[0], line, status, tone]),
		]);

	it("lists requests newest first, approved loans by urgency and closed ones latest first", () => {
		const closed = { borrower: omar, startDate: "2026-12-12", endDate: "2026-12-13" };
		const queue = incoming.of({
			loans: [
				makeIncomingLoan("returned", { ...closed, status: "returned" }),
				makeIncomingLoan("cancelled", {
					...closed,
					status: "cancelled",
					requestedAt: momentOn("2027-01-08"),
				}),
				makeIncomingLoan("declined", {
					status: "declined",
					startDate: "2026-12-20",
					endDate: "2026-12-20",
					borrower: omar,
				}),
				makeIncomingLoan("booked", { status: "approved" }),
				makeIncomingLoan("out-long", { status: "approved", startDate: "2027-01-06" }),
				makeIncomingLoan("out-short", {
					status: "approved",
					startDate: "2027-01-07",
					endDate: "2027-01-09",
				}),
				makeIncomingLoan("late", {
					status: "approved",
					startDate: "2027-01-01",
					endDate: "2027-01-04",
					isOverdue: true,
					daysOverdue: 4,
				}),
				makeIncomingLoan("older", { requestedAt: momentOn("2027-01-05"), borrower: omar }),
				makeIncomingLoan("newer", { startDate: "2027-01-14", endDate: "2027-01-17" }),
			],
			dates,
		});

		expect(read(queue)).toEqual([
			[
				"To answer",
				[
					["newer", "Ada N.", "14 to 17\u00a0Jan", "normal"],
					["older", "Omar S.", "10 to 12\u00a0Jan", "normal"],
				],
			],
			[
				"Approved",
				[
					["late", "Ada N.", "4 days late", "alert"],
					["out-short", "Ada N.", "Back Sat\u00a09", "normal"],
					["out-long", "Ada N.", "Back Tue\u00a012", "normal"],
					["booked", "Ada N.", "From Sun\u00a010", "normal"],
				],
			],
			[
				"Closed",
				[
					["declined", "Omar S., 20\u00a0Dec", "Declined", "normal"],
					["cancelled", "Omar S., 12 to 13\u00a0Dec", "Cancelled", "normal"],
					["returned", "Omar S., 12 to 13\u00a0Dec", "Returned", "normal"],
				],
			],
		]);
		expect(queue.ids).toEqual([
			"newer",
			"older",
			"late",
			"out-short",
			"out-long",
			"booked",
			"declined",
			"cancelled",
			"returned",
		]);
	});

	it("lets the tool's name decide a tie", () => {
		const queue = incoming.of({
			loans: [
				makeIncomingLoan("request-saw", { tool: "Saw" }),
				makeIncomingLoan("request-auger", { tool: "Auger" }),
				makeIncomingLoan("booked-saw", { tool: "Saw", status: "approved" }),
				makeIncomingLoan("booked-auger", { tool: "Auger", status: "approved" }),
				makeIncomingLoan("closed-saw", { tool: "Saw", status: "expired" }),
				makeIncomingLoan("closed-auger", { tool: "Auger", status: "expired" }),
			],
			dates,
		});

		expect(queue.ids).toEqual([
			"request-auger",
			"request-saw",
			"booked-auger",
			"booked-saw",
			"closed-auger",
			"closed-saw",
		]);
	});

	it("leaves out a group without a loan", () => {
		const queue = incoming.of({ loans: [makeIncomingLoan("one", { status: "expired" })], dates });

		expect(queue.groups.map(({ title }) => title)).toEqual(["Closed"]);
		expect(incoming.of({ loans: [], dates })).toEqual({ groups: [], ids: [] });
	});
});

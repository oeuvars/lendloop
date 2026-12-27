import { describe, expect, it } from "vitest";
import { DayPhrases } from "../day-phrases";
import { LoanPhases } from "../phases";
import { makeBorrowedLoan, makeDates } from "../test-loans";
import { LoanRows } from "./loan-rows";
import { RequestQueue } from "./request-queue";

describe("RequestQueue", () => {
	const phases = new LoanPhases();
	const requests = new RequestQueue({
		phases,
		rows: new LoanRows({ phases, phrases: new DayPhrases() }),
	});
	const dates = makeDates();

	it("lists what is running by urgency, then what is closed", () => {
		const queue = requests.of({
			loans: [
				makeBorrowedLoan("returned", {
					status: "returned",
					startDate: "2026-12-05",
					endDate: "2026-12-07",
				}),
				makeBorrowedLoan("expired", {
					status: "expired",
					startDate: "2026-12-12",
					endDate: "2026-12-14",
					lender: { firstName: "Lena", lastInitial: "M" },
				}),
				makeBorrowedLoan("asked-later", { startDate: "2027-01-18", endDate: "2027-01-20" }),
				makeBorrowedLoan("asked-sooner", { startDate: "2027-01-14", endDate: "2027-01-16" }),
				makeBorrowedLoan("booked", { status: "approved" }),
				makeBorrowedLoan("out", { status: "approved", startDate: "2027-01-06", endDate: "2027-01-10" }),
				makeBorrowedLoan("late", {
					status: "approved",
					startDate: "2027-01-01",
					endDate: "2027-01-04",
					isOverdue: true,
					daysOverdue: 4,
				}),
			],
			dates,
		});

		expect(
			queue.groups.map(({ title, rows }) => [
				title,
				rows.map(({ loanIds, line, status, tone }) => [loanIds[0], line, status, tone]),
			]),
		).toEqual([
			[
				"Open",
				[
					["late", "Ada N., 1 to 4\u00a0Jan", "4 days late", "alert"],
					["out", "Ada N., 6 to 10\u00a0Jan", "Back Sun\u00a010", "normal"],
					["booked", "Ada N., 10 to 12\u00a0Jan", "From Sun\u00a010", "normal"],
					["asked-sooner", "Ada N., 14 to 16\u00a0Jan", "Requested", "pending"],
					["asked-later", "Ada N., 18 to 20\u00a0Jan", "Requested", "pending"],
				],
			],
			[
				"Closed",
				[
					["expired", "Lena M., 12 to 14\u00a0Dec", "Expired", "normal"],
					["returned", "Ada N., 5 to 7\u00a0Dec", "Returned", "normal"],
				],
			],
		]);
		expect(queue.ids).toEqual([
			"late",
			"out",
			"booked",
			"asked-sooner",
			"asked-later",
			"expired",
			"returned",
		]);
	});

	it("is empty without a loan", () => {
		expect(requests.of({ loans: [], dates })).toEqual({ groups: [], ids: [] });
	});
});

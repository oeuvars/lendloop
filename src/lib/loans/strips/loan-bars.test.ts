import { describe, expect, it } from "vitest";
import { StripLayout } from "@/components/ui/day-strip/strip-layout";
import { DayPhrases } from "../day-phrases";
import { LoanPhases } from "../phases";
import { makeDates, makeIncomingLoan } from "../test-loans";
import { LoanBars } from "./loan-bars";

describe("LoanBars", () => {
	const bars = new LoanBars({ phases: new LoanPhases(), phrases: new DayPhrases() });
	const { today } = makeDates();
	const approved = (startDate: string) => makeIncomingLoan("loan", { status: "approved", startDate });
	const late = makeIncomingLoan("loan", {
		status: "approved",
		startDate: "2027-01-01",
		endDate: "2027-01-04",
		isOverdue: true,
		daysOverdue: 4,
	});

	it.each([
		{ drawn: "a request", loan: makeIncomingLoan("loan"), state: "asks" },
		{ drawn: "a loan that starts tomorrow", loan: approved("2027-01-09"), state: "approved" },
		{ drawn: "a loan that starts today", loan: approved("2027-01-08"), state: "out" },
		{ drawn: "a loan that has started", loan: approved("2027-01-06"), state: "out" },
	])("draws $drawn as $state", ({ loan, state }) => {
		expect(bars.of(loan, { today })).toEqual([
			{ id: "loan", startDate: loan.startDate, endDate: loan.endDate, state },
		]);
	});

	it("follows a late loan with its late days and names the first bar only", () => {
		expect(bars.of(late, { today, label: "Borrower", note: "Remark" })).toEqual([
			{
				id: "loan",
				startDate: "2027-01-01",
				endDate: "2027-01-04",
				state: "out",
				label: "Borrower",
				note: "Remark",
			},
			{ id: "loan-late", startDate: "2027-01-05", endDate: today, state: "late", label: "4 days late" },
		]);
	});

	it("makes a late pair that a row joins", () => {
		const row = new StripLayout({ today, bars: bars.of(late, { today }) });

		expect(
			row.bars.map(({ line, continuesBefore, continuesAfter }) => [line, continuesBefore, continuesAfter]),
		).toEqual([
			[0, false, true],
			[0, true, false],
		]);
	});

	it.each(["returned", "declined", "cancelled", "expired"] as const)(
		"draws nothing for a %s loan",
		(status) => {
			expect(bars.of(makeIncomingLoan("loan", { status }), { today })).toEqual([]);
		},
	);
});

import { describe, expect, it } from "vitest";
import type { Id } from "../../../../convex/_generated/dataModel";
import type { Loan } from "../../../../shared/types";
import { loanBars } from "./loan-bars";
import { StripLayout } from "./strip-layout";

const today = "2026-12-25";

function loan(changes: Partial<Loan> = {}) {
	return {
		loanId: "loan" as Id<"loans">,
		startDate: "2026-12-20",
		endDate: "2026-12-28",
		status: "approved" as const,
		isOverdue: false,
		daysOverdue: 0,
		...changes,
	};
}

const late = loan({ startDate: "2026-12-15", endDate: "2026-12-21", isOverdue: true, daysOverdue: 4 });

describe("loanBars", () => {
	it.each([
		[loan({ status: "requested" }), false, "asks"],
		[loan({ status: "requested" }), true, "waiting"],
		// Starting tomorrow, starting today, and started.
		[loan({ startDate: "2026-12-26" }), false, "approved"],
		[loan({ startDate: today }), false, "out"],
		[loan(), false, "out"],
	])("draws %o, own %s, as %s", (drawn, isOwn, state) => {
		expect(loanBars(drawn, { today, isOwn })).toEqual([
			{ id: "loan", startDate: drawn.startDate, endDate: drawn.endDate, state },
		]);
	});

	it("follows a late loan with its late days and names the first bar only", () => {
		expect(loanBars(late, { today, label: "Borrower" })).toEqual([
			{ id: "loan", startDate: "2026-12-15", endDate: "2026-12-21", state: "out", label: "Borrower" },
			{ id: "loan-late", startDate: "2026-12-22", endDate: today, state: "late", label: "4 days late" },
		]);
	});

	it("makes a late pair that a row joins", () => {
		const row = new StripLayout({ today, bars: loanBars(late, { today }) });

		expect(
			row.bars.map(({ line, continuesBefore, continuesAfter }) => [line, continuesBefore, continuesAfter]),
		).toEqual([
			[0, false, true],
			[0, true, false],
		]);
	});

	it.each(["returned", "declined", "cancelled", "expired"] as const)("draws nothing for a %s loan", (status) => {
		expect(loanBars({ ...loan(), status }, { today })).toEqual([]);
	});
});

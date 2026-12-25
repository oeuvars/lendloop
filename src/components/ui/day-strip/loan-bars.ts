import { loanBook } from "@/lib/loans";
import type { Loan } from "../../../../shared/types";
import { shiftCalendarDate } from "../calendar-date";
import type { StripBar } from "./types";

/**
 * The bars that draw one loan, so a page can pass every loan it has.
 *
 * - `requested` is `asks`, for its lender and its borrower alike.
 * - `approved` is `approved` until its first day, and `out` from that day on.
 * - A late loan is `out`, followed by a `late` bar from the day after it was due until `today`.
 * - `returned`, `declined`, `cancelled` and `expired` have no bar.
 *
 * `label` names the loan's first bar. The late one says how late it is.
 */
export function loanBars(
	{
		loanId,
		startDate,
		endDate,
		status,
		isOverdue,
		daysOverdue,
	}: Pick<Loan, "loanId" | "startDate" | "endDate" | "status" | "isOverdue" | "daysOverdue">,
	{ today, label }: { today: string; label?: string },
): StripBar[] {
	if (status !== "requested" && status !== "approved") return [];

	const agreed = startDate > today ? "approved" : "out";
	const bar: StripBar = {
		id: loanId,
		startDate,
		endDate,
		label,
		state: status === "requested" ? "asks" : agreed,
	};

	if (!isOverdue) return [bar];

	const late: StripBar = {
		id: `${loanId}-late`,
		startDate: shiftCalendarDate(endDate, { days: 1 }),
		endDate: today,
		state: "late",
		label: loanBook.describeLateness(daysOverdue),
	};

	return [bar, late];
}

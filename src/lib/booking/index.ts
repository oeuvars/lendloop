import { LOAN_POLICY } from "../../../shared/constants";
import type { BorrowedLoan, DateRange, ToolSummary } from "../../../shared/types";
import { Availability } from "./availability";
import { FreeWindow } from "./free-window";
import { ToolDays } from "./tool-days";
import type { DateProblem, DrawnWeek, LoansOnTool, RequestBlocker, RowFacts, ToolSchedule } from "./types";
import { WeekBars } from "./week-bars";
import { WeekPages } from "./week-pages";

/**
 * Borrowing a tool: the rules of asking, which the server checks again, the calendar the days are
 * chosen on, and the words a row of the list says of the tool.
 */
export class Booking {
	private readonly weekBars = new WeekBars();
	private readonly availability = new Availability();
	readonly freeWindow = new FreeWindow();

	/** Which days of a tool can be chosen, given the days it is booked. */
	daysFor(schedule: ToolSchedule) {
		return new ToolDays(schedule);
	}

	/** The weeks of a calendar on the community's date `today`, a page at a time. */
	weeksFor({ today }: { today: string }) {
		return new WeekPages({ today });
	}

	/** The bars of one week of a tool's calendar. */
	barsFor(week: DrawnWeek) {
		return this.weekBars.of(week);
	}

	/** The days the person's approved loans on a tool take. */
	heldDays(borrowed: LoansOnTool) {
		return this.weekBars.heldDays(borrowed);
	}

	/** What the row of a tool says of when the person can have it. */
	availabilityOf(row: RowFacts) {
		return this.availability.of(row);
	}

	/** Why this person cannot ask for this tool at all, or null when they can. */
	blockerFor({
		tool,
		loans,
	}: {
		tool: Pick<ToolSummary, "toolId" | "isOwn">;
		loans: Pick<BorrowedLoan, "loanId" | "tool" | "status" | "startDate" | "endDate">[];
	}): RequestBlocker | null {
		if (tool.isOwn) return { kind: "own-tool" };

		const waiting = loans.filter((loan) => loan.status === "requested");
		const forThisTool = waiting.find((loan) => loan.tool.toolId === tool.toolId);
		if (forThisTool) {
			const { loanId, startDate, endDate } = forThisTool;

			return { kind: "already-requested", loanId, dates: { startDate, endDate } };
		}

		return waiting.length >= LOAN_POLICY.MAX_OPEN_REQUESTS ? { kind: "too-many-requests" } : null;
	}

	/** What is wrong with a chosen range, which can go stale while the page stays open. */
	problemWith({
		range,
		today,
		bookedRanges,
	}: {
		range: DateRange | undefined;
		today: string;
		bookedRanges: DateRange[];
	}): DateProblem | null {
		if (!range) return "missing";
		if (range.startDate < today) return "passed";

		const isBooked = bookedRanges.some(
			(booked) => range.startDate <= booked.endDate && booked.startDate <= range.endDate,
		);

		return isBooked ? "booked" : null;
	}
}

export const booking = new Booking();

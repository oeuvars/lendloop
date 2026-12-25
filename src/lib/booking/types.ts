import type { StatusTone } from "@/components/ui/types";
import type { DateWriter } from "@/lib/dates/writer";
import type { BorrowedLoan, DateRange, ToolSummary } from "../../../shared/types";

/** How a day of a tool's calendar is written. Only an `open` day can be chosen. */
export type DayState = "open" | "closed" | "booked";

/** What a calendar reads of the person's own loans on one tool. */
export type DatedLoan = Pick<
	BorrowedLoan,
	"loanId" | "startDate" | "endDate" | "status" | "isOverdue" | "daysOverdue"
>;

/** The community's date, and the ranges one tool is booked. */
export interface ToolSchedule {
	today: string;
	bookedRanges: DateRange[];
}

/** The person's own loans on one tool, read on the community's date `today`. */
export interface LoansOnTool {
	loans: DatedLoan[];
	today: string;
}

/** What the bars of one week of a tool's calendar are drawn from. */
export interface DrawnWeek {
	/** The first day of the week. */
	monday: string;
	bookedRanges: DateRange[];
	/** The person's own loans on the tool. */
	loans: DatedLoan[];
	/** What the person has chosen. */
	range?: DateRange;
	dates: Pick<DateWriter, "today" | "length">;
}

/** What the status of a tool's row is read from. */
export interface RowFacts {
	tool: Pick<ToolSummary, "toolId" | "isOnLoan" | "dueDate">;
	/** Every loan the person has as a borrower. */
	loans: Pick<BorrowedLoan, "tool" | "status" | "startDate" | "isOverdue">[];
	dates: Pick<DateWriter, "today" | "day">;
}

/** The words at the right of a row about a tool, and how strongly they ask for attention. */
export interface RowStatus {
	status: string;
	tone: StatusTone;
}

/** Why a tool's page shows a note where the request form would be. */
export type RequestBlocker =
	| { kind: "own-tool" }
	| { kind: "already-requested"; loanId: BorrowedLoan["loanId"]; dates: DateRange }
	| { kind: "too-many-requests" };

/** Why the chosen dates cannot be sent. */
export type DateProblem = "missing" | "passed" | "booked";

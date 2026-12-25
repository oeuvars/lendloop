import type { DayCount, StripBar, StripNotes } from "@/components/ui/day-strip/types";
import type { StatusTone } from "@/components/ui/types";
import type { Id } from "../../../convex/_generated/dataModel";
import type { IncomingLoan, Loan } from "../../../shared/types";

/** One message about a loan: when, what became of it, and both in one sentence. */
export interface LoanActivityLine {
	notificationId: string;
	/** "Yesterday". */
	age: string;
	/** "Reminder sent". */
	outcome: string;
	/** "Reminder sent yesterday". Only a message that was sent has its age in it. */
	sentence: string;
	/** The message did not arrive and will not be tried again. */
	isFailed: boolean;
}

/** Where a loan stands today. */
export type LoanPhase = "requested" | "booked" | "out" | "late" | "closed";

/** One row of a list of loans. */
export interface LoanRow {
	/** Every loan the row stands for. Its address names the first. */
	loanIds: Id<"loans">[];
	tool: Loan["tool"];
	line: string;
	status: string;
	tone: StatusTone;
}

/** Rows under one title. */
export interface LoanGroup {
	title: string;
	rows: LoanRow[];
	/** What will stand here, for a group without rows. */
	note?: string;
}

/** A list of loans, and the id of every loan in it, in the order of the rows. */
export interface LoanQueue {
	groups: LoanGroup[];
	ids: Id<"loans">[];
}

/** What of a loan decides its bars on a strip of days. */
export type DrawnLoan = Pick<
	Loan,
	"loanId" | "startDate" | "endDate" | "status" | "isOverdue" | "daysOverdue"
>;

/** What a strip says about one of its loans, to each side in its own words. */
export interface StripWords {
	/** What the bar says. */
	label: string;
	/** A remark at the end of the bar. */
	note?: string;
	/** The loan in the label of the strip. */
	sentence: string;
}

/** A row of days with the loans that fall on them. */
export interface LoanStrip {
	/** What it shows, in sentences. */
	label: string;
	startDate: string;
	dayCount: DayCount;
	bars: StripBar[];
	/** The reminders of a late loan. */
	notes?: StripNotes;
}

/** What an opened loan says, all but the facts in its columns. */
export interface LoanSummary {
	/** The short facts under the tool's name. */
	specifications: string[];
	/** What there is to know, in a sentence. */
	title: string;
	/** A line under the title. */
	subtitle: string | null;
	/** Null for a closed loan. */
	strip: LoanStrip | null;
	/** What the buttons do or what happens next. */
	note: string | null;
}

/** A request beside the others for its tool. */
export interface PendingRequest {
	loan: IncomingLoan;
	/** The borrower's first name, or the whole name beside another of that first name. */
	shortName: string;
	/** What the borrower did with this lender's tools before, and has of them now. */
	pastLoans: string;
}

/** Requests for one tool that want some of the same days, or a single one. */
export interface RequestGroup {
	title: string;
	strip: LoanStrip;
	requests: PendingRequest[];
	note: string;
}

/** Every request that waits for one tool. */
export interface OpenRequests {
	specifications: string[];
	groups: RequestGroup[];
}

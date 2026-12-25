import type { Id } from "../../../../convex/_generated/dataModel";
import type {
	BorrowerHistory,
	IncomingLoan,
	LoanStatus,
	Neighbor,
	NotificationKind,
	NotificationStatus,
} from "../../../../shared/types";

/** A tool as `constants.ts` writes it. */
export type SampleTool = Pick<IncomingLoan["tool"], "name" | "category" | "condition" | "timesLent"> & {
	toolId: string;
};

/** A borrower as `constants.ts` writes them, with the address an open loan would show. */
export type SampleNeighbor = Neighbor & { email: string; history: BorrowerHistory };

/** One message about a sample loan. */
export interface SampleMessage {
	kind: NotificationKind;
	/** `sent` when left out. */
	status?: NotificationStatus;
	daysAgo: number;
}

/** A loan as `constants.ts` writes it, with every day counted from today. */
export interface SampleLoan {
	loanId: string;
	tool: SampleTool;
	borrower: SampleNeighbor;
	status: LoanStatus;
	/** Days from today to the first day of the loan, negative in the past. */
	startsIn: number;
	/** Days from today to the last day of the loan, negative in the past. */
	endsIn: number;
	askedDaysAgo: number;
	decidedDaysAgo?: number;
	returnedDaysAgo?: number;
	messages: readonly SampleMessage[];
}

/** Loans that have something in common, under the heading that says what. */
export interface LoanGroup {
	title: string;
	loans: IncomingLoan[];
}

/** The loans as the list shows them. */
export interface LoanQueue {
	/** The groups that have at least one loan. */
	groups: LoanGroup[];
	/** The id of every row, from the first to the last. */
	ids: Id<"loans">[];
}

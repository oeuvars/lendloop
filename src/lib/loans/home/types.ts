import type { Id } from "../../../../convex/_generated/dataModel";
import type { BorrowedLoan, IncomingLoan, LoanParty } from "../../../../shared/types";

/** A loan and the side of it the person is on. */
export type OwnLoan =
	| { party: "lender"; loan: IncomingLoan }
	| { party: "borrower"; loan: BorrowedLoan };

/**
 * What Home has shown since the person came to it. What stood there keeps its place until they leave, so
 * that nothing moves under the pointer when they answer.
 */
export interface HomeVisit {
	/** Each loan that was open during the visit, as it was when it was last open. */
	openLoans: ReadonlyMap<Id<"loans">, OwnLoan>;
	/**
	 * Those of them seen closed since, as they were then. A list holds only the newest closed loans, so an old
	 * one can leave it as it closes.
	 */
	closedLoans: ReadonlyMap<Id<"loans">, OwnLoan>;
	/** The request each card last showed, by its tool, in the order of the cards. */
	cardRequestIds: ReadonlyMap<Id<"tools">, Id<"loans">>;
}

/** The requests for one tool, on one card. */
export interface ToolRequests {
	tool: IncomingLoan["tool"];
	/** What the card opens and answers: the only request, the first of several, or the one that was answered. */
	loan: IncomingLoan;
	/** Under the name: "Healer" and "30 to 31 Dec", or "2 requests" and the days they span. */
	facts: readonly [string, string];
	/** What there is to know before the answer, or what became of the request. */
	sentence: string;
	/** How many requests wait for the tool. None once they are answered. */
	waitingCount: number;
}

/** What stands at the end of a row: the one thing to do about the loan, or a remark. */
export type NextLoanEnd =
	| { kind: "return"; loan: IncomingLoan }
	| { kind: "email"; address: string; firstName: string }
	| { kind: "remark"; words: string };

/** One row of "Next". */
export interface NextLoan {
	own: OwnLoan;
	/** The day it is about, `YYYY-MM-DD`. For a late loan the day it was due. */
	date: string;
	/** Beside the number of the day: "Today", "Mon" in the current month, "Jan" outside it. */
	dayNote: string;
	/** "Jigsaw, back from Healer". */
	words: string;
	/** "4 days late". Null for any other loan. */
	lateness: string | null;
	/** Null when there is nothing to do and nothing to say. */
	end: NextLoanEnd | null;
}

/** What Home shows a person who has something open. */
export interface HomeDay {
	/** "Two neighbors wait for your answer." */
	headline: string;
	/** The tools a headline about late loans means, when cards stand between it and their rows. */
	lateTools: { words: string; own: OwnLoan } | null;
	cards: ToolRequests[];
	/** Requests that wait and have no card. */
	otherRequestCount: number;
	nextLoans: NextLoan[];
	/** Open loans that have no row, by the side the person is on. */
	otherLoanCounts: Record<LoanParty, number>;
}

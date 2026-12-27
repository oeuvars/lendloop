import type { BorrowedLoan, IncomingLoan } from "../../../shared/types";

/** Where the person goes as they answer, which the page around `LoanActions` decides. */
export interface AnswerMoves {
	/** Gives the focus to something that stays, for an answer that takes away what `loan` was answered on. */
	focusAway: (loan: IncomingLoan | BorrowedLoan) => void;
	/** Opens what comes after the answer. Left out on a page that does not show one loan at a time. */
	openAfter?: (loan: IncomingLoan, outcome: { answer: "approval" | "decline" }) => void;
}

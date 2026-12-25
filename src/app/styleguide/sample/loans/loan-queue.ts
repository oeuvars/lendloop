import type { IncomingLoan } from "../../../../../shared/types";
import type { LoanQueue } from "../types";

/**
 * The order of the list. The list draws it and both sides of the pane hand its ids to `useOpenedId`, so
 * it is worked out here, once.
 */
export function queueLoans({ loans, today }: { loans: IncomingLoan[]; today: string }): LoanQueue {
	const approved = loans.filter((loan) => loan.status === "approved");
	const groups = [
		{ title: "To answer", loans: loans.filter((loan) => loan.status === "requested") },
		{ title: "Out now", loans: approved.filter((loan) => loan.startDate <= today) },
		{ title: "Coming up", loans: approved.filter((loan) => loan.startDate > today) },
		{ title: "Done", loans: loans.filter((loan) => loan.status !== "requested" && loan.status !== "approved") },
	].filter((group) => group.loans.length > 0);

	return { groups, ids: groups.flatMap((group) => group.loans.map((loan) => loan.loanId)) };
}

import type { BorrowedLoan, DateRange, IncomingLoan } from "../../../shared/types";

/**
 * What a loan list looks like once the server accepts an action, for showing it before the server
 * answers. A loan the action no longer applies to is left as it is, because the list may have moved
 * on while the action was on its way.
 */
export class LoanUpdates {
	/** Approving also declines every other request for the tool that wants any of the same days. */
	withApproval({ loans, loanId }: { loans: IncomingLoan[]; loanId: string }): IncomingLoan[] {
		const approved = loans.find((loan) => loan.loanId === loanId && loan.status === "requested");
		if (!approved) return loans;

		return loans.map((loan): IncomingLoan => {
			if (loan.loanId === loanId) return { ...loan, status: "approved" };

			const isRival =
				loan.status === "requested" &&
				loan.tool.toolId === approved.tool.toolId &&
				this.overlaps(loan, approved);

			return isRival ? { ...loan, status: "declined" } : loan;
		});
	}

	withDecline({ loans, loanId }: { loans: IncomingLoan[]; loanId: string }): IncomingLoan[] {
		return loans.map(
			(loan): IncomingLoan =>
				loan.loanId === loanId && loan.status === "requested" ? { ...loan, status: "declined" } : loan,
		);
	}

	withReturn({ loans, loanId }: { loans: IncomingLoan[]; loanId: string }): IncomingLoan[] {
		return loans.map(
			(loan): IncomingLoan =>
				loan.loanId === loanId && loan.status === "approved"
					? {
							...loan,
							status: "returned",
							isOverdue: false,
							daysOverdue: 0,
							borrower: { ...loan.borrower, email: null },
						}
					: loan,
		);
	}

	withCancellation({ loans, loanId }: { loans: BorrowedLoan[]; loanId: string }): BorrowedLoan[] {
		return loans.map(
			(loan): BorrowedLoan =>
				loan.loanId === loanId && loan.canCancel
					? {
							...loan,
							status: "cancelled",
							canCancel: false,
							isOverdue: false,
							daysOverdue: 0,
							lender: { ...loan.lender, email: null },
						}
					: loan,
		);
	}

	/** Both ends are inclusive, as on the server. */
	private overlaps(first: DateRange, second: DateRange) {
		return first.startDate <= second.endDate && second.startDate <= first.endDate;
	}
}

import type { BorrowerHistory } from "../../../shared/types";
import type { Doc, Id } from "../../_generated/dataModel";
import type { Calendar } from "./calendar";

/**
 * What one lender's loans say about each tool and each borrower. It is built from that lender's
 * own loans, so nothing a borrower did with another lender can reach it. A loan counts only if
 * its tool has gone out.
 */
export class LendingRecord {
	private readonly lendingCounts = new Map<Id<"tools">, number>();
	private readonly histories = new Map<Id<"users">, BorrowerHistory>();
	private readonly loansOut = new Map<Id<"users">, Id<"loans">[]>();

	/**
	 * `loans` must hold every returned and every approved loan of one lender, and may hold others.
	 * The counting happens once, here, because `incoming` asks for every row and turning a
	 * timestamp into a community date costs microseconds each time.
	 */
	constructor({ loans, calendar }: { loans: Doc<"loans">[]; calendar: Calendar }) {
		for (const loan of loans) {
			if (!calendar.hasGoneOut(loan)) continue;

			const { _id: loanId, toolId, borrowerId, status } = loan;
			this.lendingCounts.set(toolId, this.timesLent(toolId) + 1);
			if (status === "returned") {
				const { returnedCount, returnedLateCount } = this.history(borrowerId);
				this.histories.set(borrowerId, {
					returnedCount: returnedCount + 1,
					returnedLateCount: returnedLateCount + (calendar.isReturnedLate(loan) ? 1 : 0),
				});
			} else {
				this.loansOut.set(borrowerId, [...this.currentLoanIds(borrowerId), loanId]);
			}
		}
	}

	timesLent(toolId: Id<"tools">): number {
		return this.lendingCounts.get(toolId) ?? 0;
	}

	history(borrowerId: Id<"users">): BorrowerHistory {
		return this.histories.get(borrowerId) ?? { returnedCount: 0, returnedLateCount: 0 };
	}

	currentLoanIds(borrowerId: Id<"users">): Id<"loans">[] {
		return this.loansOut.get(borrowerId) ?? [];
	}
}

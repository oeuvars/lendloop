import type { LoanDisplayStatus } from "@/components/ui/types";
import type { BorrowedLoan, IncomingLoan, Loan, LoanActivity } from "../../../shared/types";
import { LoanHistory } from "./history";
import { LoanUpdates } from "./updates";

/** What the screens know about loans: how one reads, and how a list changes when a person acts. */
export class LoanBook {
	private readonly history = new LoanHistory();
	private readonly updates = new LoanUpdates();

	/** The status to show. Overdue is derived from the dates and is not a stored status. */
	statusOf({ status, isOverdue }: Pick<Loan, "status" | "isOverdue">): LoanDisplayStatus {
		return isOverdue ? "overdue" : status;
	}

	describeLateness(daysOverdue: number) {
		return `${daysOverdue} ${daysOverdue === 1 ? "day" : "days"} late`;
	}

	activityLines(history: { activity: LoanActivity[]; now: number }) {
		return this.history.lines(history);
	}

	withApproval(change: { loans: IncomingLoan[]; loanId: string }) {
		return this.updates.withApproval(change);
	}

	withDecline(change: { loans: IncomingLoan[]; loanId: string }) {
		return this.updates.withDecline(change);
	}

	withReturn(change: { loans: IncomingLoan[]; loanId: string }) {
		return this.updates.withReturn(change);
	}

	withCancellation(change: { loans: BorrowedLoan[]; loanId: string }) {
		return this.updates.withCancellation(change);
	}
}

export const loanBook = new LoanBook();

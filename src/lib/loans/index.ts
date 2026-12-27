import type { LoanDisplayStatus } from "@/components/ui/types";
import type { DateWriter } from "@/lib/dates/writer";
import type { Id } from "../../../convex/_generated/dataModel";
import type {
	BorrowedLoan,
	DateRange,
	IncomingLoan,
	Loan,
	LoanActivity,
	Neighbor,
} from "../../../shared/types";
import { BorrowedLoans } from "./borrowed";
import { DayPhrases } from "./day-phrases";
import { LoanHistory } from "./history";
import { LoanHome } from "./home";
import type { HomeVisit, ToolRequests } from "./home/types";
import { LentLoans } from "./lent";
import { LoanPhases } from "./phases";
import { LoanQueues } from "./queues";
import { LoanStrips } from "./strips";
import type { DrawnLoan } from "./types";
import { LoanUpdates } from "./updates";

/** What the screens know about loans: how one reads, and how a list changes when a person acts. */
export class LoanBook {
	private readonly history = new LoanHistory();
	private readonly updates = new LoanUpdates();
	private readonly phases = new LoanPhases();
	private readonly phrases = new DayPhrases();
	private readonly queues = new LoanQueues({ phases: this.phases, phrases: this.phrases });
	private readonly strips = new LoanStrips({ phases: this.phases, phrases: this.phrases });
	private readonly lent = new LentLoans({ phases: this.phases, phrases: this.phrases, strips: this.strips });
	private readonly home = new LoanHome({ phases: this.phases, phrases: this.phrases, lent: this.lent });
	private readonly borrowed = new BorrowedLoans({
		phases: this.phases,
		phrases: this.phrases,
		strips: this.strips,
	});

	/** The status to show. Overdue is derived from the dates and is not a stored status. */
	statusOf({ status, isOverdue }: Pick<Loan, "status" | "isOverdue">): LoanDisplayStatus {
		return isOverdue ? "overdue" : status;
	}

	describeLateness(daysOverdue: number) {
		return this.phrases.lateness(daysOverdue);
	}

	phaseOf(loan: Pick<Loan, "status" | "isOverdue" | "startDate">, { today }: { today: string }) {
		return this.phases.phaseOf(loan, { today });
	}

	/** The visit with what is open now. The same object when nothing new was seen. */
	continuedHomeVisit(visit: HomeVisit, lists: { incoming: IncomingLoan[]; borrowed: BorrowedLoan[] }) {
		return this.home.continuedVisit(visit, lists);
	}

	/** What Home shows, or null when nothing is open and nothing of the visit is left to show. */
	homeDay(lists: {
		incoming: IncomingLoan[];
		borrowed: BorrowedLoan[];
		visit: HomeVisit;
		dates: DateWriter;
	}) {
		return this.home.day(lists);
	}

	/** The card to go to once the request for the tool `after` is answered, or null. */
	nextHomeCard(cards: ToolRequests[], { after }: { after: Id<"tools"> }) {
		return this.home.nextCard(cards, { after });
	}

	incomingQueue(list: { loans: IncomingLoan[]; dates: DateWriter }) {
		return this.queues.incoming(list);
	}

	requestQueue(list: { loans: BorrowedLoan[]; dates: DateWriter }) {
		return this.queues.requests(list);
	}

	/** For a loan that is `requested`. */
	openRequests(opened: { loan: IncomingLoan; loans: IncomingLoan[]; dates: DateWriter }) {
		return this.lent.openRequests(opened);
	}

	/** For any other loan of the lender. */
	lentLoan(opened: { loan: IncomingLoan; loans: IncomingLoan[]; dates: DateWriter }) {
		return this.lent.summary(opened);
	}

	borrowedLoan(opened: { loan: BorrowedLoan; dates: DateWriter }) {
		return this.borrowed.summary(opened);
	}

	/** What the borrower reads while a request waits for the lender. */
	waitingWords(request: DateRange & { lender: Neighbor }, { dates }: { dates: DateWriter }) {
		return this.borrowed.waitingWords(request, { dates });
	}

	/** What the borrower is told once a cancellation went through, and when it did not. */
	cancellationWords(loan: Pick<BorrowedLoan, "status"> & { lender: Neighbor }) {
		return this.borrowed.cancellationWords(loan);
	}

	/** The request to answer once this one is declined, or null. */
	requestAfter(loan: IncomingLoan, { loans }: { loans: IncomingLoan[] }) {
		return this.lent.requestAfter(loan, { loans });
	}

	/** The bars that draw one loan on a strip of days. `label` names it. */
	stripBars(loan: DrawnLoan, { today, label }: { today: string; label?: string }) {
		return this.strips.barsOf(loan, { today, label });
	}

	/** Newest first. */
	activityLines(history: { activity: LoanActivity[]; dates: DateWriter }) {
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

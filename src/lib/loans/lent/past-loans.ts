import type { DateWriter } from "@/lib/dates/writer";
import type { BorrowerHistory, IncomingLoan } from "../../../../shared/types";
import { LIST_FORMAT } from "../constants";
import type { DayPhrases } from "../day-phrases";
import { sortedBy } from "../order";

/** What a lender's own loans say about a borrower. */
export class PastLoans {
	private readonly phrases: DayPhrases;
	private readonly lists = new Intl.ListFormat(LIST_FORMAT.LOCALE);

	constructor({ phrases }: { phrases: DayPhrases }) {
		this.phrases = phrases;
	}

	/** How earlier loans went, then which tools of the lender the borrower has now. */
	describe({ borrower }: IncomingLoan, { loans, dates }: { loans: IncomingLoan[]; dates: DateWriter }) {
		const record = this.record(borrower.history);
		const held = this.heldBy(borrower, { loans });
		if (held.length === 0) return record;

		// A late tool is named last, so that what follows it does not read as late too.
		const ordered = sortedBy(held, (loan) => [Number(loan.isOverdue), loan.endDate, loan.tool.name]);
		const tools = ordered.map((loan) =>
			loan.isOverdue
				? `your ${loan.tool.name}, ${this.phrases.lateness(loan.daysOverdue)}`
				: `your ${loan.tool.name} until ${dates.deadline(loan.endDate)}`,
		);

		return `${record}, has ${this.lists.format(tools)}`;
	}

	/** The same as `describe`, as one sentence about the borrower by name. */
	sentenceAbout({ borrower }: IncomingLoan, { loans, dates }: { loans: IncomingLoan[]; dates: DateWriter }) {
		const parts = [
			this.returns(borrower.history),
			this.holding(this.heldBy(borrower, { loans }), { dates }),
		].filter((part) => part !== null);
		if (parts.length === 0) return `${borrower.firstName} has not borrowed from you before.`;

		return `${borrower.firstName} ${parts.join(", and ")}.`;
	}

	/** The loans of the lender's tools that the borrower has now. */
	private heldBy(borrower: IncomingLoan["borrower"], { loans }: { loans: IncomingLoan[] }) {
		// A loan just marked returned keeps its id on the borrower until the server answers.
		return loans.filter(
			(loan) => loan.status === "approved" && borrower.currentLoanIds.includes(loan.loanId),
		);
	}

	/** "brought back 2 of 3 loans on time", or null for a borrower who has brought nothing back. */
	private returns({ returnedCount, returnedLateCount }: BorrowerHistory) {
		if (returnedCount === 0) return null;
		if (returnedCount === 1) return `brought back 1 loan ${returnedLateCount === 0 ? "on time" : "late"}`;
		if (returnedLateCount === returnedCount) {
			return `brought back ${returnedLateCount} of ${returnedCount} loans late`;
		}

		return `brought back ${returnedCount - returnedLateCount} of ${returnedCount} loans on time`;
	}

	/** "has a tool of yours until Tuesday", or null for a borrower who has none. */
	private holding(held: IncomingLoan[], { dates }: { dates: DateWriter }) {
		const [first, second] = held;
		if (!first) return null;

		if (second) {
			const lateCount = held.filter((loan) => loan.isOverdue).length;
			if (lateCount === 0) return `has ${this.phrases.inWords(held.length)} tools of yours now`;

			return lateCount === 1
				? "is late with a tool of yours"
				: `is late with ${this.phrases.inWords(lateCount)} tools of yours`;
		}

		return first.isOverdue
			? `is ${this.phrases.lateness(first.daysOverdue)} with a tool of yours`
			: `has a tool of yours until ${dates.deadline(first.endDate)}`;
	}

	private record({ returnedCount, returnedLateCount }: BorrowerHistory) {
		if (returnedCount === 0) return "None";

		const loans = `${returnedCount} from you`;
		if (returnedCount === 1) return `${loans}, ${returnedLateCount === 0 ? "back on time" : "back late"}`;
		if (returnedLateCount === 0) return `${loans}, all back on time`;
		if (returnedLateCount === returnedCount) return `${loans}, all back late`;

		return `${loans}, ${returnedLateCount} of them late`;
	}
}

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
		// A loan just marked returned keeps its id on the borrower until the server answers.
		const held = loans.filter(
			(loan) => loan.status === "approved" && borrower.currentLoanIds.includes(loan.loanId),
		);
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

	private record({ returnedCount, returnedLateCount }: BorrowerHistory) {
		if (returnedCount === 0) return "None";

		const loans = `${returnedCount} from you`;
		if (returnedCount === 1) return `${loans}, ${returnedLateCount === 0 ? "back on time" : "back late"}`;
		if (returnedLateCount === 0) return `${loans}, all back on time`;
		if (returnedLateCount === returnedCount) return `${loans}, all back late`;

		return `${loans}, ${returnedLateCount} of them late`;
	}
}

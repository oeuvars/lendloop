import type { DateWriter } from "@/lib/dates/writer";
import { neighborNames } from "@/lib/neighbors";
import { toolFacts } from "@/lib/tool-facts";
import { REMINDER_POLICY } from "../../../../shared/constants";
import type { BorrowedLoan, DateRange, Neighbor } from "../../../../shared/types";
import { BORROWER_BARS, BORROWER_ENDINGS } from "../constants";
import type { DayPhrases } from "../day-phrases";
import type { LoanPhases } from "../phases";
import type { LoanStrips } from "../strips";
import type { LoanSummary, StripWords } from "../types";

/** What the borrower of a tool reads about a loan. */
export class BorrowedLoans {
	private readonly phases: LoanPhases;
	private readonly phrases: DayPhrases;
	private readonly strips: LoanStrips;

	constructor({ phases, phrases, strips }: { phases: LoanPhases; phrases: DayPhrases; strips: LoanStrips }) {
		this.phases = phases;
		this.phrases = phrases;
		this.strips = strips;
	}

	summary({ loan, dates }: { loan: BorrowedLoan; dates: DateWriter }): LoanSummary {
		const isClosed = this.phases.phaseOf(loan, { today: dates.today }) === "closed";

		return {
			specifications: [...toolFacts.of(loan.tool), `From ${neighborNames.describeLender(loan.lender)}`],
			...this.describeStanding(loan, { dates }),
			strip: isClosed
				? null
				: this.strips.make({
						about: [loan],
						dates,
						describe: (drawn) => this.stripWords(drawn, { dates }),
					}),
		};
	}

	/** What the borrower reads while a request waits for the lender. */
	waitingWords(request: DateRange & { lender: Neighbor }, { dates }: { dates: DateWriter }) {
		return {
			title: `You asked for ${dates.long(request)}.`,
			subtitle: `${neighborNames.describe(request.lender)} has not answered yet.`,
		};
	}

	/** What the borrower is told once a cancellation went through, and when it did not. */
	cancellationWords({ status, lender }: Pick<BorrowedLoan, "status"> & { lender: Neighbor }) {
		const isApproved = status === "approved";

		return {
			done: `${isApproved ? "Loan" : "Request"} cancelled. ${neighborNames.describe(lender)} gets an email.`,
			failed: `The ${isApproved ? "loan" : "request"} was not cancelled.`,
		};
	}

	private describeStanding(
		loan: BorrowedLoan,
		{ dates }: { dates: DateWriter },
	): Pick<LoanSummary, "title" | "subtitle" | "note"> {
		const { firstName } = loan.lender;
		const name = neighborNames.describe(loan.lender);
		const subtitle = null;

		switch (this.phases.phaseOf(loan, { today: dates.today })) {
			case "requested":
				return { ...this.waitingWords(loan, { dates }), note: null };
			case "booked":
				return {
					title: `Pick it up from ${firstName} ${this.phrases.on(loan.startDate, { dates })}.`,
					subtitle,
					note: `Cancelling sends ${name} an email.`,
				};
			case "out": {
				const every = `every ${REMINDER_POLICY.INTERVAL_DAYS} days`;

				return {
					title: `Give it back to ${firstName} ${this.phrases.by(loan.endDate, { dates })}.`,
					subtitle,
					note: `${name} marks it returned. If it is late, you get a reminder ${every}.`,
				};
			}
			case "late":
				return {
					title: `You are ${this.phrases.lateness(loan.daysOverdue)}.`,
					subtitle,
					note: this.describeLateReturn(loan, { dates }),
				};
			default:
				return { title: this.describeEnding(loan, { dates }), subtitle, note: null };
		}
	}

	private describeLateReturn(loan: BorrowedLoan, { dates }: { dates: DateWriter }) {
		const marking = `${neighborNames.describe(loan.lender)} marks it returned.`;
		if (this.strips.nextReminderDate(loan, { today: dates.today }) === null) return marking;

		return `${marking} Until then you get a reminder every ${REMINDER_POLICY.INTERVAL_DAYS} days.`;
	}

	private describeEnding(loan: BorrowedLoan, { dates }: { dates: DateWriter }) {
		const { firstName } = loan.lender;

		if (this.phases.isCalledOff(loan, { today: dates.today })) return `${firstName} called this loan off.`;
		if (loan.status === "returned") {
			return `${firstName} marked it returned ${this.phrases.since(loan.returnedAt, { dates })}.`;
		}
		if (loan.status === "cancelled") {
			return loan.decidedAt === null
				? BORROWER_ENDINGS.REQUEST_CANCELLED
				: BORROWER_ENDINGS.LOAN_CANCELLED;
		}

		return loan.status === "expired" ? BORROWER_ENDINGS.EXPIRED : BORROWER_ENDINGS.DECLINED;
	}

	private stripWords(loan: BorrowedLoan, { dates }: { dates: DateWriter }): StripWords {
		const days = dates.long(loan);

		switch (this.phases.phaseOf(loan, { today: dates.today })) {
			case "requested":
				return { label: BORROWER_BARS.REQUESTED, sentence: this.waitingWords(loan, { dates }).title };
			case "booked":
				return { label: BORROWER_BARS.APPROVED, sentence: `You have it booked for ${days}.` };
			case "late": {
				const lateness = this.phrases.lateness(loan.daysOverdue);

				return { label: BORROWER_BARS.OUT, sentence: `You had it for ${days} and are ${lateness}.` };
			}
			default:
				return {
					label: BORROWER_BARS.OUT,
					note: `Until ${dates.day(loan.endDate)}`,
					sentence: `You have it for ${days}.`,
				};
		}
	}
}

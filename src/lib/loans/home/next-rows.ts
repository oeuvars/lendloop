import { STATUS_DISPLAY } from "@/components/ui/constants";
import { DATE_WORDS } from "@/lib/dates/constants";
import type { DateWriter } from "@/lib/dates/writer";
import { neighborNames } from "@/lib/neighbors";
import type { Neighbor } from "../../../../shared/types";
import type { DayPhrases } from "../day-phrases";
import { sortedBy } from "../order";
import type { LoanPhases } from "../phases";
import { HOME_LIMITS } from "./constants";
import type { HomeOrder } from "./home-order";
import type { HomeDay, HomeVisit, NextLoan, NextLoanEnd, OwnLoan } from "./types";

/**
 * The rows under "Next": every open loan but the requests to answer, and the loans of the visit that have
 * closed since.
 */
export class NextRows {
	private readonly phases: LoanPhases;
	private readonly phrases: DayPhrases;
	private readonly order: HomeOrder;

	constructor({ phases, phrases, order }: { phases: LoanPhases; phrases: DayPhrases; order: HomeOrder }) {
		this.phases = phases;
		this.phrases = phrases;
		this.order = order;
	}

	/** `loans` are those of both sides as they are now, the closed ones included. */
	of(
		visit: HomeVisit,
		{ loans, dates }: { loans: OwnLoan[]; dates: DateWriter },
	): Pick<HomeDay, "nextLoans" | "otherLoanCounts"> {
		const { today } = dates;
		// `now` is the loan as it is, and `own` the one that gives its row its place, its day and its words.
		// A closed loan keeps those of the visit, because the server takes its lateness with it when it
		// closes.
		const pairs = loans.flatMap((now) => {
			const own = this.phases.isOpen(now.loan) ? now : visit.openLoans.get(now.loan.loanId);
			// A request to answer has a card and no row.
			if (!own || (own.party === "lender" && own.loan.status === "requested")) return [];

			return [{ own, now }];
		});
		const listed = sortedBy(pairs, ({ own }) => this.order.urgencyKey(own, { today }));
		const hidden = listed.slice(HOME_LIMITS.ROWS).filter(({ now }) => this.phases.isOpen(now.loan));

		return {
			nextLoans: listed.slice(0, HOME_LIMITS.ROWS).map(({ own, now }) => this.row(own, { now, dates })),
			otherLoanCounts: {
				lender: hidden.filter(({ own }) => own.party === "lender").length,
				borrower: hidden.filter(({ own }) => own.party === "borrower").length,
			},
		};
	}

	/** The row of a loan. `own` gives its day and its words, and `now`, the loan as it is, its end. */
	private row(own: OwnLoan, { now, dates }: { now: OwnLoan; dates: DateWriter }): NextLoan {
		const { today } = dates;
		const { loan } = own;
		const date = this.phases.handoverDate(loan, { today });
		const isLate = this.phases.phaseOf(loan, { today }) === "late";

		return {
			own: now,
			date,
			dayNote: dates.dayNote(date),
			words: `${loan.tool.name}, ${this.whereabouts(own, { today })}`,
			lateness: isLate ? this.phrases.lateness(loan.daysOverdue) : null,
			end: this.phases.isOpen(now.loan)
				? this.end(now, { dates })
				: { kind: "remark", words: STATUS_DISPLAY.LOAN[now.loan.status].label },
		};
	}

	/** What follows the name of the tool: "back from Healer". */
	private whereabouts(own: OwnLoan, { today }: { today: string }) {
		const name = this.shortName(own.party === "lender" ? own.loan.borrower : own.loan.lender);
		if (own.loan.status === "requested") return `once ${name} says yes`;
		if (this.phases.isToPickUp(own.loan, { today })) {
			return own.party === "lender" ? `out to ${name}` : `pick up from ${name}`;
		}
		if (own.party === "borrower") return `back to ${name}`;

		return this.phases.phaseOf(own.loan, { today }) === "late" ? `still with ${name}` : `back from ${name}`;
	}

	/** "Dragon R." with the initial held to the name, so that a narrow row does not leave it alone. */
	private shortName(person: Neighbor) {
		const described = neighborNames.describe(person);
		if (!person.lastInitial) return described;

		const gap = described.lastIndexOf(" ");

		return gap === -1 ? described : `${described.slice(0, gap)}${DATE_WORDS.SPACE}${described.slice(gap + 1)}`;
	}

	/** What stands at the end of the row of an open loan. */
	private end(own: OwnLoan, { dates }: { dates: DateWriter }): NextLoanEnd | null {
		const { loan } = own;
		if (loan.status === "requested") {
			return { kind: "remark", words: `Asked ${this.phrases.since(loan.requestedAt, { dates })}` };
		}

		const isToPickUp = this.phases.isToPickUp(loan, { today: dates.today });
		if (!isToPickUp && own.party === "lender") return { kind: "return", loan: own.loan };
		if (isToPickUp && dates.daysUntil(loan.startDate) > HOME_LIMITS.EMAIL_DAYS_AHEAD) {
			const { startDate, endDate } = loan;
			const isOneDay = startDate === endDate;
			const words = isOneDay ? dates.length(loan) : `Until ${dates.short({ startDate: endDate, endDate })}`;

			return { kind: "remark", words };
		}

		const { email, firstName } = own.party === "lender" ? own.loan.borrower : own.loan.lender;

		return email ? { kind: "email", address: email, firstName } : null;
	}
}

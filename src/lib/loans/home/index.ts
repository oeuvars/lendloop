import type { DateWriter } from "@/lib/dates/writer";
import type { Id } from "../../../../convex/_generated/dataModel";
import type { BorrowedLoan, IncomingLoan } from "../../../../shared/types";
import type { DayPhrases } from "../day-phrases";
import type { LentLoans } from "../lent";
import type { LoanPhases } from "../phases";
import { HomeHeadline } from "./headline";
import { HomeOrder } from "./home-order";
import { NextRows } from "./next-rows";
import { RequestCards } from "./request-cards";
import type { HomeDay, HomeVisit, OwnLoan, ToolRequests } from "./types";
import { HomeVisits } from "./visits";

/** What Home says about the loans of a person, from what they lend and what they borrow. */
export class LoanHome {
	private readonly phases: LoanPhases;
	private readonly visits: HomeVisits;
	private readonly headline: HomeHeadline;
	private readonly requestCards: RequestCards;
	private readonly nextRows: NextRows;

	constructor({ phases, phrases, lent }: { phases: LoanPhases; phrases: DayPhrases; lent: LentLoans }) {
		const order = new HomeOrder({ phases });
		this.phases = phases;
		this.visits = new HomeVisits({ phases, order });
		this.headline = new HomeHeadline({ phases, phrases, order });
		this.requestCards = new RequestCards({ order, lent });
		this.nextRows = new NextRows({ phases, phrases, order });
	}

	/** The visit with what is open now. The same object when nothing new was seen. */
	continuedVisit(visit: HomeVisit, lists: { incoming: IncomingLoan[]; borrowed: BorrowedLoan[] }) {
		return this.visits.continued(visit, { incoming: lists.incoming, loans: this.ownLoans(lists) });
	}

	/** What Home shows, or null when nothing is open and nothing of the visit is left to show. */
	day({
		incoming,
		borrowed,
		visit,
		dates,
	}: {
		incoming: IncomingLoan[];
		borrowed: BorrowedLoan[];
		visit: HomeVisit;
		dates: DateWriter;
	}): HomeDay | null {
		const loans = this.visits.withThoseThatLeft(visit, this.ownLoans({ incoming, borrowed }));
		const open = loans.filter(({ loan }) => this.phases.isOpen(loan));
		const lent = loans.flatMap((own) => (own.party === "lender" ? [own.loan] : []));
		const cards = this.requestCards.of(visit, { incoming: lent, dates });
		const { nextLoans, otherLoanCounts } = this.nextRows.of(visit, { loans, dates });
		if (open.length === 0 && cards.length === 0 && nextLoans.length === 0) return null;

		const withoutCard = incoming.filter(
			({ status, tool }) => status === "requested" && !visit.cardRequestIds.has(tool.toolId),
		);

		return {
			headline: this.headline.sentence(open, { dates }),
			lateTools: cards.length > 0 ? this.headline.lateTools(open, { dates }) : null,
			cards,
			otherRequestCount: withoutCard.length,
			nextLoans,
			otherLoanCounts,
		};
	}

	/** The card to go to once the request for the tool `after` is answered, or null. */
	nextCard(cards: ToolRequests[], { after }: { after: Id<"tools"> }) {
		return this.requestCards.next(cards, { after });
	}

	/** The loans of both sides, each with the side the person is on. */
	private ownLoans({ incoming, borrowed }: { incoming: IncomingLoan[]; borrowed: BorrowedLoan[] }): OwnLoan[] {
		return [
			...incoming.map((loan) => ({ party: "lender" as const, loan })),
			...borrowed.map((loan) => ({ party: "borrower" as const, loan })),
		];
	}
}

import type { IncomingLoan } from "../../../../shared/types";
import type { LoanPhases } from "../phases";
import { HOME_LIMITS } from "./constants";
import type { HomeOrder } from "./home-order";
import type { HomeVisit, OwnLoan } from "./types";

/** What a visit to Home remembers of what it has shown. */
export class HomeVisits {
	private readonly phases: LoanPhases;
	private readonly order: HomeOrder;

	constructor({ phases, order }: { phases: LoanPhases; order: HomeOrder }) {
		this.phases = phases;
		this.order = order;
	}

	/** The visit with what is open now. The same object when nothing new was seen. */
	continued(visit: HomeVisit, { incoming, loans }: { incoming: IncomingLoan[]; loans: OwnLoan[] }): HomeVisit {
		const seen = loans.filter(
			({ loan }) => this.phases.isOpen(loan) && visit.openLoans.get(loan.loanId)?.loan !== loan,
		);
		const closed = loans.filter(
			({ loan }) =>
				!this.phases.isOpen(loan) &&
				visit.openLoans.has(loan.loanId) &&
				visit.closedLoans.get(loan.loanId)?.loan !== loan,
		);
		const shown = this.newlyShown(visit, { incoming });
		if (seen.length === 0 && closed.length === 0 && shown.length === 0) return visit;

		// Setting a key that is there keeps its place, so neither a loan nor a card moves.
		return {
			openLoans: this.noted(visit.openLoans, seen),
			closedLoans: this.noted(visit.closedLoans, closed),
			cardRequestIds: new Map([...visit.cardRequestIds, ...shown]),
		};
	}

	/** `loans` as they are, and after them those the visit saw close that the lists no longer hold. */
	withThoseThatLeft(visit: HomeVisit, loans: OwnLoan[]) {
		const listed = new Set(loans.map(({ loan }) => loan.loanId));

		return [...loans, ...[...visit.closedLoans.values()].filter(({ loan }) => !listed.has(loan.loanId))];
	}

	private noted(known: HomeVisit["openLoans"], loans: OwnLoan[]) {
		return new Map([...known, ...loans.map((own) => [own.loan.loanId, own] as const)]);
	}

	/**
	 * The requests the cards show now and did not before, by their tools: the first one that waits, for each
	 * tool that has a card or still gets one. A card whose tool has none waiting keeps what it showed.
	 */
	private newlyShown({ cardRequestIds }: HomeVisit, { incoming }: { incoming: IncomingLoan[] }) {
		const first = this.order
			.requestsByTool(incoming)
			.map(([request]) => [request.tool.toolId, request.loanId] as const);
		const added = first
			.filter(([toolId]) => !cardRequestIds.has(toolId))
			.slice(0, HOME_LIMITS.CARDS - cardRequestIds.size);
		const changed = first.filter(
			([toolId, loanId]) => cardRequestIds.has(toolId) && cardRequestIds.get(toolId) !== loanId,
		);

		return [...changed, ...added];
	}
}

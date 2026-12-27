import type { DateWriter } from "@/lib/dates/writer";
import { neighborNames } from "@/lib/neighbors";
import type { Id } from "../../../../convex/_generated/dataModel";
import type { IncomingLoan } from "../../../../shared/types";
import type { LentLoans } from "../lent";
import type { HomeOrder } from "./home-order";
import type { HomeVisit, ToolRequests } from "./types";

/** The cards of the requests to answer, one for each tool. */
export class RequestCards {
	private readonly order: HomeOrder;
	private readonly lent: LentLoans;

	constructor({ order, lent }: { order: HomeOrder; lent: LentLoans }) {
		this.order = order;
		this.lent = lent;
	}

	/** In the order of the visit. */
	of(visit: HomeVisit, { incoming, dates }: { incoming: IncomingLoan[]; dates: DateWriter }): ToolRequests[] {
		const waiting = new Map(
			this.order.requestsByTool(incoming).map((requests) => [requests[0].tool.toolId, requests]),
		);

		return [...visit.cardRequestIds].flatMap(([toolId, shownId]) => {
			const requests = waiting.get(toolId);
			if (requests) return [this.waitingCard(requests, { incoming, dates })];

			const answered = incoming.find((loan) => loan.loanId === shownId);

			return answered ? [this.answeredCard(answered, { dates })] : [];
		});
	}

	/**
	 * The next card with a waiting request after the card of the tool `after`, from the first one again past
	 * the last. Never that card itself. Null when no other card waits.
	 */
	next(cards: ToolRequests[], { after }: { after: Id<"tools"> }): ToolRequests | null {
		const index = cards.findIndex(({ tool }) => tool.toolId === after);
		const others = [...cards.slice(index + 1), ...cards.slice(0, Math.max(index, 0))];

		return others.find(({ waitingCount }) => waitingCount > 0) ?? null;
	}

	/** `requests` are those that wait for one tool, the first by day first. */
	private waitingCard(
		requests: IncomingLoan[],
		{ incoming, dates }: { incoming: IncomingLoan[]; dates: DateWriter },
	): ToolRequests {
		const [first] = requests;
		const context = { loans: incoming, dates };
		const card = { tool: first.tool, loan: first, waitingCount: requests.length };
		if (requests.length === 1) {
			return {
				...card,
				facts: this.facts(first, { dates }),
				sentence: this.lent.borrowerSentence(first, context),
			};
		}

		// They are ordered by their first days, so only the last day has to be looked for.
		const endDate = requests.map((request) => request.endDate).sort().at(-1) ?? first.endDate;

		return {
			...card,
			facts: [`${requests.length} requests`, dates.short({ startDate: first.startDate, endDate })],
			sentence: this.lent.requestsSentence(first, context),
		};
	}

	/** The card of a request that no longer waits. */
	private answeredCard(request: IncomingLoan, { dates }: { dates: DateWriter }): ToolRequests {
		return {
			tool: request.tool,
			loan: request,
			facts: this.facts(request, { dates }),
			sentence: this.lent.outcomeSentence(request, { dates }),
			waitingCount: 0,
		};
	}

	/** Who asks, and for which days. */
	private facts(request: IncomingLoan, { dates }: { dates: DateWriter }): ToolRequests["facts"] {
		return [neighborNames.describe(request.borrower), dates.short(request)];
	}
}

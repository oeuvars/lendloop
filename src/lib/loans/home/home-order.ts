import type { Id } from "../../../../convex/_generated/dataModel";
import type { IncomingLoan } from "../../../../shared/types";
import { sortedBy } from "../order";
import type { LoanPhases } from "../phases";
import type { OwnLoan } from "./types";

/** The orders Home puts loans in. */
export class HomeOrder {
	private readonly phases: LoanPhases;

	constructor({ phases }: { phases: LoanPhases }) {
		this.phases = phases;
	}

	/**
	 * The requests that wait for each tool, by first day and time of asking. The tools go by the first day
	 * of their first request, and then by name.
	 */
	requestsByTool(incoming: IncomingLoan[]): IncomingLoan[][] {
		const requests = incoming.filter((loan) => loan.status === "requested");
		const byTool = new Map<Id<"tools">, IncomingLoan[]>();

		for (const request of sortedBy(requests, (loan) => [loan.startDate, loan.requestedAt])) {
			const { toolId } = request.tool;
			byTool.set(toolId, [...(byTool.get(toolId) ?? []), request]);
		}

		return sortedBy([...byTool.values()], ([first]) => [first.startDate, first.tool.name]);
	}

	/** Loans in the order of `urgencyKey`. */
	byUrgency(loans: OwnLoan[], { today }: { today: string }) {
		return sortedBy(loans, (own) => this.urgencyKey(own, { today }));
	}

	/**
	 * What a loan is compared by, for `sortedBy`. Late loans come first, the most days late first. After
	 * them by the day the tool next changes hands, and on one day agreed loans before requests. Ties go by
	 * the name of the tool.
	 */
	urgencyKey({ loan }: OwnLoan, { today }: { today: string }) {
		// The id comes last, so that two loans that are alike never trade places.
		if (this.phases.phaseOf(loan, { today }) === "late") {
			return [0, -loan.daysOverdue, loan.tool.name, loan.loanId];
		}

		return [
			1,
			this.phases.handoverDate(loan, { today }),
			loan.status === "requested" ? 1 : 0,
			loan.tool.name,
			loan.loanId,
		];
	}
}

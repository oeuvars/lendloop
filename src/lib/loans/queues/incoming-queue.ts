import type { DateWriter } from "@/lib/dates/writer";
import { neighborNames } from "@/lib/neighbors";
import type { IncomingLoan } from "../../../../shared/types";
import { QUEUE_GROUPS } from "../constants";
import { sortedBy } from "../order";
import type { LoanPhases } from "../phases";
import type { LoanQueue } from "../types";
import type { LoanRows } from "./loan-rows";

/** Everything neighbors asked to borrow from one lender. */
export class IncomingQueue {
	private readonly phases: LoanPhases;
	private readonly rows: LoanRows;

	constructor({ phases, rows }: { phases: LoanPhases; rows: LoanRows }) {
		this.phases = phases;
		this.rows = rows;
	}

	of({ loans, dates }: { loans: IncomingLoan[]; dates: DateWriter }): LoanQueue {
		const nameOf = (loan: IncomingLoan) => neighborNames.describe(loan.borrower);
		const requests = loans.filter((loan) => loan.status === "requested");
		const approved = loans.filter((loan) => loan.status === "approved");
		const closed = loans.filter((loan) => this.phases.phaseOf(loan, { today: dates.today }) === "closed");

		return this.rows.queue([
			{
				title: QUEUE_GROUPS.TO_ANSWER.title,
				// The newest request first.
				rows: sortedBy(requests, (loan) => [-loan.requestedAt, loan.tool.name]).map((loan) =>
					this.rows.make(loan, { line: nameOf(loan), status: dates.short(loan) }),
				),
			},
			{ title: QUEUE_GROUPS.APPROVED.title, rows: this.rows.byStanding(approved, { dates, line: nameOf }) },
			{ title: QUEUE_GROUPS.CLOSED.title, rows: this.rows.closed(closed, { dates, nameOf }) },
		]);
	}
}

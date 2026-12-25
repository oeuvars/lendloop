import type { DateWriter } from "@/lib/dates/writer";
import { neighborNames } from "@/lib/neighbors";
import type { BorrowedLoan } from "../../../../shared/types";
import { QUEUE_GROUPS } from "../constants";
import type { LoanPhases } from "../phases";
import type { LoanQueue } from "../types";
import type { LoanRows } from "./loan-rows";

/** Everything one person asked to borrow. */
export class RequestQueue {
	private readonly phases: LoanPhases;
	private readonly rows: LoanRows;

	constructor({ phases, rows }: { phases: LoanPhases; rows: LoanRows }) {
		this.phases = phases;
		this.rows = rows;
	}

	of({ loans, dates }: { loans: BorrowedLoan[]; dates: DateWriter }): LoanQueue {
		const nameOf = (loan: BorrowedLoan) => neighborNames.describe(loan.lender);
		const isClosed = (loan: BorrowedLoan) =>
			this.phases.phaseOf(loan, { today: dates.today }) === "closed";

		return this.rows.queue([
			{
				title: QUEUE_GROUPS.OPEN.title,
				rows: this.rows.byStanding(
					loans.filter((loan) => !isClosed(loan)),
					{ dates, line: (loan) => `${nameOf(loan)}, ${dates.short(loan)}` },
				),
			},
			{ title: QUEUE_GROUPS.CLOSED.title, rows: this.rows.closed(loans.filter(isClosed), { dates, nameOf }) },
		]);
	}
}

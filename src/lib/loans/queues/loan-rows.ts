import { STATUS_DISPLAY } from "@/components/ui/constants";
import type { DateWriter } from "@/lib/dates/writer";
import type { Loan } from "../../../../shared/types";
import { LOAN_ORDER } from "../constants";
import type { DayPhrases } from "../day-phrases";
import { sortedBy } from "../order";
import type { LoanPhases } from "../phases";
import type { LoanGroup, LoanQueue, LoanRow } from "../types";

/** What the lists of loans share: how a row is made, where it stands, and how the rows add up. */
export class LoanRows {
	private readonly phases: LoanPhases;
	private readonly phrases: DayPhrases;

	constructor({ phases, phrases }: { phases: LoanPhases; phrases: DayPhrases }) {
		this.phases = phases;
		this.phrases = phrases;
	}

	/** The row of a single loan. */
	make(
		loan: Loan,
		{ line, status, tone = "normal" }: { line: string; status: string; tone?: LoanRow["tone"] },
	): LoanRow {
		return { loanIds: [loan.loanId], tool: loan.tool, line, status, tone };
	}

	/** Late, out, booked and requested loans, in that order and each by its next date. */
	byStanding<T extends Loan>(
		loans: T[],
		{ dates, line }: { dates: DateWriter; line: (loan: T) => string },
	) {
		const { today } = dates;

		return sortedBy(loans, (loan) => [
			LOAN_ORDER.PHASE_RANKS[this.phases.phaseOf(loan, { today })],
			this.phases.nextDate(loan, { today }),
			loan.tool.name,
		]).map((loan) => this.make(loan, { line: line(loan), ...this.standing(loan, { dates }) }));
	}

	/** Closed loans, the latest start first and then the newest request. */
	closed<T extends Loan>(
		loans: T[],
		{ dates, nameOf }: { dates: DateWriter; nameOf: (loan: T) => string },
	) {
		return sortedBy(loans, (loan) => [-Date.parse(loan.startDate), -loan.requestedAt, loan.tool.name]).map(
			(loan) =>
				this.make(loan, {
					line: `${nameOf(loan)}, ${dates.short(loan)}`,
					...this.standing(loan, { dates }),
				}),
		);
	}

	/** The list of the groups that have a row. */
	queue(groups: LoanGroup[]): LoanQueue {
		const filled = groups.filter((group) => group.rows.length > 0);

		return {
			groups: filled,
			ids: filled.flatMap((group) => group.rows.flatMap((row) => row.loanIds)),
		};
	}

	/** What stands at the right of a row that says where its loan is. */
	private standing(loan: Loan, { dates }: { dates: DateWriter }): Pick<LoanRow, "status" | "tone"> {
		switch (this.phases.phaseOf(loan, { today: dates.today })) {
			case "late":
				return { status: this.phrases.lateness(loan.daysOverdue), tone: "alert" };
			case "out":
				return { status: `Back ${dates.day(loan.endDate)}`, tone: "normal" };
			case "booked":
				return { status: `From ${dates.day(loan.startDate)}`, tone: "normal" };
			default: {
				const { label, tone } = STATUS_DISPLAY.LOAN[loan.status];

				return { status: label, tone };
			}
		}
	}
}

import { shiftCalendarDate } from "@/components/ui/calendar-date";
import type { StripBar } from "@/components/ui/day-strip/types";
import { LOAN_BARS } from "../constants";
import type { DayPhrases } from "../day-phrases";
import type { LoanPhases } from "../phases";
import type { DrawnLoan } from "../types";

/** The bars that draw one loan on a strip of days. */
export class LoanBars {
	private readonly phases: LoanPhases;
	private readonly phrases: DayPhrases;

	constructor({ phases, phrases }: { phases: LoanPhases; phrases: DayPhrases }) {
		this.phases = phases;
		this.phrases = phrases;
	}

	/**
	 * One bar for the agreed days, which `label` and `note` belong to. A late loan has a second one, from
	 * the day after it was due until `today`, that says how late it is. A closed loan has none.
	 */
	of(loan: DrawnLoan, { today, label, note }: { today: string; label?: string; note?: string }): StripBar[] {
		const phase = this.phases.phaseOf(loan, { today });
		if (phase === "closed") return [];

		const { loanId, startDate, endDate } = loan;
		const agreed: StripBar = {
			id: loanId,
			startDate,
			endDate,
			state: LOAN_BARS.STATES[phase],
			label,
			note,
		};
		if (phase !== "late") return [agreed];

		const late: StripBar = {
			id: `${loanId}-late`,
			startDate: shiftCalendarDate(endDate, { days: 1 }),
			endDate: today,
			state: "late",
			label: this.phrases.lateness(loan.daysOverdue),
		};

		return [agreed, late];
	}
}

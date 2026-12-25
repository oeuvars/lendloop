import { shiftCalendarDate } from "@/components/ui/calendar-date";
import { STRIP_DAYS } from "@/components/ui/day-strip/constants";
import type { StripBar } from "@/components/ui/day-strip/types";
import { loanBook } from "@/lib/loans";
import type { DateRange } from "../../../shared/types";
import { BAR_WORDS } from "./constants";
import type { DrawnWeek, LoansOnTool } from "./types";

/** What a tool's calendar draws across its days. */
export class WeekBars {
	/** The days the person's approved loans take. A late one runs to today. */
	heldDays({ loans, today }: LoansOnTool): DateRange[] {
		return loans
			.filter((loan) => loan.status === "approved")
			.map(({ startDate, endDate, isOverdue }) => ({ startDate, endDate: isOverdue ? today : endDate }));
	}

	/**
	 * The bars of the week that starts on `monday`. A booked range that shares a day with an approved
	 * loan of the person's is left out, because the loan's bar stands for it.
	 */
	of({ monday, bookedRanges, loans, range, dates }: DrawnWeek): StripBar[] {
		const { today } = dates;
		const week = { startDate: monday, endDate: shiftCalendarDate(monday, { days: STRIP_DAYS.WEEK - 1 }) };
		const held = this.heldDays({ loans, today });
		const booked: StripBar[] = bookedRanges
			.filter((taken) => !held.some((days) => this.isSharing(taken, days)))
			.map((taken) => ({
				...taken,
				id: `booked-${taken.startDate}`,
				state: "booked",
				label: BAR_WORDS.BOOKED,
			}));
		const own = loans.flatMap((loan) => loanBook.stripBars(loan, { today, label: BAR_WORDS.OWN }));
		if (range) own.push({ ...range, id: "chosen", state: "asks", label: BAR_WORDS.OWN });

		return [...booked, ...own.map((bar) => this.continued(bar, { monday, dates }))].filter((bar) =>
			this.isSharing(bar, week),
		);
	}

	/** A bar of the person's that began before the week says how long it is, and not again whose. */
	private continued(bar: StripBar, { monday, dates }: Pick<DrawnWeek, "monday" | "dates">): StripBar {
		if (bar.label !== BAR_WORDS.OWN || bar.startDate >= monday) return bar;

		return { ...bar, label: undefined, note: dates.length(bar) };
	}

	private isSharing(one: DateRange, other: DateRange) {
		return one.startDate <= other.endDate && other.startDate <= one.endDate;
	}
}

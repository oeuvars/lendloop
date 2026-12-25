import { shiftCalendarDate } from "@/components/ui/calendar-date";
import { LOAN_POLICY } from "../../../shared/constants";
import type { DateRange } from "../../../shared/types";
import type { DayState, ToolSchedule } from "./types";

/**
 * Which days of one tool can be chosen. A loan starts today or later, at most the lead time ahead,
 * and runs over free days only, for at most the longest range.
 *
 * A chosen range of one day is open, and a later day can become its end. A longer one is complete.
 */
export class ToolDays {
	private readonly today: string;
	private readonly lastStart: string;
	private readonly bookedRanges: DateRange[];

	constructor({ today, bookedRanges }: ToolSchedule) {
		this.today = today;
		this.lastStart = shiftCalendarDate(today, { days: LOAN_POLICY.MAX_LEAD_DAYS });
		this.bookedRanges = bookedRanges;
	}

	isBooked(date: string) {
		return this.bookedRanges.some(({ startDate, endDate }) => date >= startDate && date <= endDate);
	}

	/** Whether the day can start a range, or end the open one. */
	canChoose(date: string, { range }: { range?: DateRange }) {
		return this.canStart(date) || this.canEnd(date, { range });
	}

	/**
	 * The range after the day is chosen: longer when the day can end the open one, nothing when it is
	 * the open day itself, and otherwise the day alone. A day that cannot be chosen changes nothing.
	 */
	rangeAfter(date: string, { range }: { range?: DateRange }): DateRange | undefined {
		if (!this.canChoose(date, { range })) return range;

		const openStart = this.openStartOf(range);
		if (date === openStart) return undefined;

		const isEnd = openStart !== undefined && this.canEnd(date, { range });

		return { startDate: isEnd ? openStart : date, endDate: date };
	}

	/** Whether the range is one day and can run on into the next. */
	canExtend(range: DateRange | undefined) {
		return range !== undefined && this.canEnd(shiftCalendarDate(range.startDate, { days: 1 }), { range });
	}

	/** `closed` is a day that has passed, or one too far ahead to start on that cannot end the open range. */
	stateOf(date: string, { range }: { range?: DateRange }): DayState {
		const isOutOfReach = date > this.lastStart && !this.canEnd(date, { range });
		if (date < this.today || isOutOfReach) return "closed";

		return this.isBooked(date) ? "booked" : "open";
	}

	private canStart(date: string) {
		return date >= this.today && date <= this.lastStart && !this.isBooked(date);
	}

	/** The first day of a one-day range that a later day can still extend. */
	private openStartOf(range: DateRange | undefined) {
		if (!range || range.startDate !== range.endDate) return undefined;

		return this.canStart(range.startDate) ? range.startDate : undefined;
	}

	private canEnd(date: string, { range }: { range?: DateRange }) {
		const openStart = this.openStartOf(range);
		if (openStart === undefined || date <= openStart) return false;
		if (date > shiftCalendarDate(openStart, { days: LOAN_POLICY.MAX_RANGE_DAYS - 1 })) return false;

		return !this.bookedRanges.some((booked) => booked.startDate <= date && booked.endDate >= openStart);
	}
}

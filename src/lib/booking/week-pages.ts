import { countCalendarDays, parseCalendarDate, shiftCalendarDate } from "@/components/ui/calendar-date";
import { STRIP_DAYS } from "@/components/ui/day-strip/constants";
import { LOAN_POLICY } from "../../../shared/constants";
import { WEEK_PAGES } from "./constants";

/**
 * The weeks of a tool's calendar, a page at a time. Pages are counted from 0. The first starts with
 * the week of today. The last ends with the week of the last day a loan can reach, so it can share
 * weeks with the page before it.
 */
export class WeekPages {
	readonly pageCount: number;
	/** The first day of every week, in order. */
	private readonly mondays: string[];

	constructor({ today }: { today: string }) {
		const first = this.mondayOf(today);
		const lastReached = shiftCalendarDate(today, {
			days: LOAN_POLICY.MAX_LEAD_DAYS + LOAN_POLICY.MAX_RANGE_DAYS - 1,
		});
		const dayCount = countCalendarDays({ startDate: first, endDate: lastReached });
		this.mondays = Array.from(Array(Math.ceil(dayCount / STRIP_DAYS.WEEK)).keys(), (week) =>
			shiftCalendarDate(first, { days: week * STRIP_DAYS.WEEK }),
		);
		this.pageCount = Math.ceil(this.mondays.length / WEEK_PAGES.WEEKS);
	}

	/** The Monday of the day's week. */
	mondayOf(date: string) {
		const weekday = parseCalendarDate(date).getDay();
		const daysIn = (weekday - WEEK_PAGES.FIRST_WEEKDAY + STRIP_DAYS.WEEK) % STRIP_DAYS.WEEK;

		return shiftCalendarDate(date, { days: -daysIn });
	}

	/** The first day of each week on a page. */
	mondaysOn(page: number) {
		const start = Math.min(page * WEEK_PAGES.WEEKS, this.mondays.length - WEEK_PAGES.WEEKS);

		return this.mondays.slice(start, start + WEEK_PAGES.WEEKS);
	}

	/** Every day on a page, in order. */
	daysOn(page: number) {
		return this.mondaysOn(page).flatMap((monday) =>
			Array.from(Array(STRIP_DAYS.WEEK).keys(), (days) => shiftCalendarDate(monday, { days })),
		);
	}

	/** Whether the day is on any page. */
	holds(date: string) {
		return this.mondays.includes(this.mondayOf(date));
	}

	/**
	 * The page that shows the day: `preferred` when it does, otherwise the first that does. A day
	 * before every page belongs to the first, and one after them to the last.
	 */
	pageOf(date: string, { preferred }: { preferred?: number } = {}) {
		const monday = this.mondayOf(date);
		if (preferred !== undefined && this.mondaysOn(preferred).includes(monday)) return preferred;
		if (date < this.mondays[0]) return 0;

		const week = this.mondays.indexOf(monday);

		return week === -1 ? this.pageCount - 1 : Math.floor(week / WEEK_PAGES.WEEKS);
	}

	/**
	 * The day of page `to` that has the week row and weekday `date` has on page `from`. The day must be
	 * on page `from`.
	 */
	samePlace(date: string, { from, to }: { from: number; to: number }) {
		const monday = this.mondayOf(date);
		const row = this.mondaysOn(from).indexOf(monday);
		const daysIn = countCalendarDays({ startDate: monday, endDate: date }) - 1;

		return shiftCalendarDate(this.mondaysOn(to)[row], { days: daysIn });
	}
}

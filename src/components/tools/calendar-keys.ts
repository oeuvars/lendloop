import { shiftCalendarDate } from "@/components/ui/calendar-date";
import type { booking } from "@/lib/booking";
import { CALENDAR_KEYS } from "./constants";
import type { CalendarPosition } from "./types";

/**
 * Where a key press leads from a day of the calendar: the same position where the calendar ends, and
 * null for a key the calendar leaves to the browser.
 */
export function positionAfter(
	key: string,
	{ date, page, weeks }: CalendarPosition & { weeks: ReturnType<typeof booking.weeksFor> },
): CalendarPosition | null {
	const step = CALENDAR_KEYS.STEPS.get(key);
	if (step !== undefined) {
		const next = shiftCalendarDate(date, { days: step });

		return weeks.holds(next) ? { date: next, page: weeks.pageOf(next, { preferred: page }) } : { date, page };
	}

	const weekday = CALENDAR_KEYS.WEEK_ENDS.get(key);
	if (weekday !== undefined) return { date: shiftCalendarDate(weeks.mondayOf(date), { days: weekday }), page };

	const turn = CALENDAR_KEYS.PAGE_TURNS.get(key);
	if (turn === undefined) return null;

	const to = page + turn;
	if (to < 0 || to >= weeks.pageCount) return { date, page };

	return { date: weeks.samePlace(date, { from: page, to }), page: to };
}

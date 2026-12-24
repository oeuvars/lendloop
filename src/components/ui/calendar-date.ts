import type { DateRange } from "../../../shared/types";
import { CALENDAR } from "./constants";

/*
 * Conversions between `YYYY-MM-DD` strings and local `Date` objects. A lending date is a day
 * on a calendar, so it is built from and read back as local parts. `toISOString` and
 * `new Date(string)` read it as UTC and move it a day in some time zones.
 */

/** Local midnight of a `YYYY-MM-DD` date. */
export function parseCalendarDate(value: string) {
	const [year, month, day] = value.split("-").map(Number);
	return new Date(year, month - 1, day);
}

/** The `YYYY-MM-DD` form of a date's local day. */
export function formatCalendarDate(date: Date) {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${month}-${day}`;
}

/** The date `days` after `value`, or before it when `days` is negative. */
export function shiftCalendarDate(value: string, { days }: { days: number }) {
	const date = parseCalendarDate(value);
	date.setDate(date.getDate() + days);
	return formatCalendarDate(date);
}

/** The number of days in a range, counting both ends. */
export function countCalendarDays({ startDate, endDate }: DateRange) {
	const span = parseCalendarDate(endDate).getTime() - parseCalendarDate(startDate).getTime();
	// Rounded, because a day that changes the clocks is not 24 hours long.
	return Math.round(span / CALENDAR.DAY_MS) + 1;
}

/** A date in words, for example "3 July 2026". */
export function describeCalendarDate(value: string) {
	return new Intl.DateTimeFormat(CALENDAR.LOCALE, CALENDAR.SPOKEN_DATE).format(parseCalendarDate(value));
}

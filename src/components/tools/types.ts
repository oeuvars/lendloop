/** A day of a tool's calendar and the page that shows it. */
export interface CalendarPosition {
	/** `YYYY-MM-DD`. */
	date: string;
	/** Counted from 0. */
	page: number;
}

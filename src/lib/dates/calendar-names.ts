import { CALENDAR_NAMES } from "./constants";
import type { NameWidth } from "./types";

/** The month and weekday names of `YYYY-MM-DD` days. */
export class CalendarNames {
	private readonly months = {
		short: new Intl.DateTimeFormat(CALENDAR_NAMES.LOCALE, CALENDAR_NAMES.SHORT_MONTH),
		long: new Intl.DateTimeFormat(CALENDAR_NAMES.LOCALE, CALENDAR_NAMES.LONG_MONTH),
	};

	private readonly weekdays = {
		short: new Intl.DateTimeFormat(CALENDAR_NAMES.LOCALE, CALENDAR_NAMES.SHORT_WEEKDAY),
		long: new Intl.DateTimeFormat(CALENDAR_NAMES.LOCALE, CALENDAR_NAMES.LONG_WEEKDAY),
	};

	month(date: string, { width = "short" }: { width?: NameWidth } = {}) {
		return this.months[width].format(Date.parse(date));
	}

	weekday(date: string, { width = "short" }: { width?: NameWidth } = {}) {
		return this.weekdays[width].format(Date.parse(date));
	}
}

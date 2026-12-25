import { parseCalendarDate } from "@/components/ui/calendar-date";
import type { DateRange } from "../../../shared/types";
import { CalendarNames } from "./calendar-names";
import { AGE_WORDS, DATE_WORDS, RANGE_WORDS } from "./constants";
import { DateWriter } from "./writer";

/** Writes lending days and the age of a moment the way every screen shows them. */
export class LoanDates {
	private readonly months = new Intl.DateTimeFormat(RANGE_WORDS.MONTH_LOCALE, RANGE_WORDS.MONTH_FORMAT);
	private readonly names = new CalendarNames();

	/** A writer that knows the moment, so it can say "tomorrow" and leave out a year nobody needs. */
	at(now: number) {
		return new DateWriter({ now, names: this.names });
	}

	/** "Sun" for a `YYYY-MM-DD` day. */
	weekday(date: string) {
		return this.names.weekday(date);
	}

	/** "Jan" for a `YYYY-MM-DD` day. */
	month(date: string) {
		return this.names.month(date);
	}

	/** "4 to 6 Jan 2027". The month and year are written once when both days share them. */
	describeRange({ startDate, endDate }: DateRange) {
		const start = this.partsOf(startDate);
		const end = this.partsOf(endDate);
		const last = [end.day, end.month, end.year].join(DATE_WORDS.SPACE);

		if (startDate === endDate) return last;

		const sharesYear = start.year === end.year;
		const sharesMonth = sharesYear && start.month === end.month;
		const first = [start.day, sharesMonth ? null : start.month, sharesYear ? null : start.year]
			.filter((part) => part !== null)
			.join(DATE_WORDS.SPACE);

		return `${first} ${RANGE_WORDS.SEPARATOR} ${last}`;
	}

	/** "2 hours ago". `at` and `now` are epoch milliseconds. */
	describeAge({ at, now }: { at: number; now: number }) {
		// The server's clock can run ahead of this one, and `now` only moves once a minute.
		const elapsed = now - at;
		const unit = AGE_WORDS.UNITS.find(({ lengthMs }) => elapsed >= lengthMs);
		if (!unit) return AGE_WORDS.NOW;

		const count = Math.floor(elapsed / unit.lengthMs);

		return `${count} ${count === 1 ? unit.one : unit.many} ${AGE_WORDS.SUFFIX}`;
	}

	private partsOf(value: string) {
		const date = parseCalendarDate(value);

		return { day: date.getDate(), month: this.months.format(date), year: date.getFullYear() };
	}
}

export const loanDates = new LoanDates();

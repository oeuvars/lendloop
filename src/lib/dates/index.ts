import { CalendarNames } from "./calendar-names";
import { DateWriter } from "./writer";

/** Writes days and moments in words, the same on every screen. */
export class LoanDates {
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
}

export const loanDates = new LoanDates();

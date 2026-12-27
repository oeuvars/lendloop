import { countCalendarDays } from "@/components/ui/calendar-date";
import { clock } from "@/lib/clock";
import type { DateRange } from "../../../shared/types";
import type { CalendarNames } from "./calendar-names";
import { DATE_DISTANCES, DATE_WORDS, RANGE_WORDS } from "./constants";
import type { NameWidth } from "./types";

/**
 * Writes days and moments as they read at one moment. Days are `YYYY-MM-DD` on the community's
 * calendar, moments are epoch milliseconds, and a day more than half a year away gets its year.
 */
export class DateWriter {
	/** The community's `YYYY-MM-DD` date. */
	readonly today: string;

	private readonly names: CalendarNames;

	constructor({ now, names }: { now: number; names: CalendarNames }) {
		this.today = clock.today({ at: now });
		this.names = names;
	}

	/** "2 to 4 Jan", "29 Dec to 1 Jan", or "4 Jan" for a single day. */
	short(range: DateRange) {
		return this.span(range, { width: "short", joint: RANGE_WORDS.SEPARATOR });
	}

	/** "28 to 30 December". Two days are a pair, "29 and 30 December". */
	long(range: DateRange) {
		const isPair = countCalendarDays(range) === 2;

		return this.span(range, { width: "long", joint: isPair ? DATE_WORDS.AND : RANGE_WORDS.SEPARATOR });
	}

	/** "3 days", both ends counted. */
	length(range: DateRange) {
		const count = countCalendarDays(range);

		return `${count} ${count === 1 ? DATE_WORDS.DAY_ONE : DATE_WORDS.DAY_MANY}`;
	}

	/** "20, 22 and 24 December". A day is named once, and a month once, after the last of its days. */
	list(days: string[]) {
		const ordered = [...new Set(days)].sort();
		const isDated = ordered.some((date) => this.isDistant(date));
		const words = ordered.map((date, index) => {
			const next = ordered[index + 1];

			return this.written(date, {
				width: next?.slice(0, 7) === date.slice(0, 7) ? undefined : "long",
				hasYear: isDated && next?.slice(0, 4) !== date.slice(0, 4),
			});
		});
		const last = words.pop() ?? "";

		return words.length === 0 ? last : `${words.join(", ")} ${DATE_WORDS.AND} ${last}`;
	}

	/** "Sun 27" in the current month and "Mon 4 Jan" outside it. `hasMonth` always names the month. */
	day(date: string, { hasMonth = false }: { hasMonth?: boolean } = {}) {
		const isCurrentMonth = date.slice(0, 7) === this.today.slice(0, 7);
		const dayOfMonth = this.written(date, {
			width: hasMonth || !isCurrentMonth ? "short" : undefined,
			hasYear: this.isDistant(date),
		});

		return `${this.names.weekday(date)}${DATE_WORDS.SPACE}${dayOfMonth}`;
	}

	/** Beside the number of a day: "Today", "Mon" in the current month, "Jan" outside it. */
	dayNote(date: string) {
		if (date === this.today) return DATE_WORDS.TODAY;

		return date.slice(0, 7) === this.today.slice(0, 7) ? this.names.weekday(date) : this.names.month(date);
	}

	/** Calendar days from today: 0 for today, 1 for tomorrow, and negative for a day that has passed. */
	daysUntil(date: string) {
		return countCalendarDays({ startDate: this.today, endDate: date }) - 1;
	}

	/** "Sun" or "Sunday" for a `YYYY-MM-DD` day. */
	weekday(date: string, options?: { width?: "short" | "long" }) {
		return this.names.weekday(date, options);
	}

	/** "Jan" for a `YYYY-MM-DD` day. */
	month(date: string) {
		return this.names.month(date);
	}

	/** "Sunday 27 December", with the year for a day more than half a year away. */
	full(date: string) {
		const dayOfMonth = this.written(date, { width: "long", hasYear: this.isDistant(date) });

		return `${this.names.weekday(date, { width: "long" })}${DATE_WORDS.SPACE}${dayOfMonth}`;
	}

	/** What follows "by" or "until": "today", "tomorrow", "Sunday" or "12 January". */
	deadline(date: string) {
		const ahead = this.daysUntil(date);

		if (ahead === 0) return DATE_WORDS.TODAY.toLowerCase();
		if (ahead === 1) return DATE_WORDS.TOMORROW;
		if (ahead > 1 && ahead <= DATE_DISTANCES.WEEKDAY_DAYS) {
			return this.names.weekday(date, { width: "long" });
		}

		return this.written(date, { width: "long", hasYear: this.isDistant(date) });
	}

	/** "Today, 09:12", "Yesterday, 18:40" or "12 December, 17:20". */
	moment(at: number, { isMidSentence = false }: { isMidSentence?: boolean } = {}) {
		const date = clock.today({ at });
		const day =
			this.recentDay(date, { isMidSentence }) ??
			this.written(date, { width: "long", hasYear: this.isDistant(date) });

		return `${day}, ${clock.timeOfDay({ at })}`;
	}

	/** "Today", "Yesterday" or "3 days ago", counted in calendar days. */
	age(at: number, { isMidSentence = false }: { isMidSentence?: boolean } = {}) {
		const date = clock.today({ at });

		return this.recentDay(date, { isMidSentence }) ?? `${-this.daysUntil(date)} ${DATE_WORDS.DAYS_AGO}`;
	}

	private recentDay(date: string, { isMidSentence }: { isMidSentence: boolean }) {
		const ahead = this.daysUntil(date);
		if (ahead < -1) return null;

		// A date after today can only come from a server clock that runs ahead of this one.
		const word = ahead === -1 ? DATE_WORDS.YESTERDAY : DATE_WORDS.TODAY;

		return isMidSentence ? word.toLowerCase() : word;
	}

	private span({ startDate, endDate }: DateRange, { width, joint }: { width: NameWidth; joint: string }) {
		const isDated = this.isDistant(startDate) || this.isDistant(endDate);
		const last = this.written(endDate, { width, hasYear: isDated });
		if (startDate === endDate) return last;

		const sharesYear = startDate.slice(0, 4) === endDate.slice(0, 4);
		const sharesMonth = startDate.slice(0, 7) === endDate.slice(0, 7);
		const first = this.written(startDate, {
			width: sharesMonth ? undefined : width,
			hasYear: isDated && !sharesYear,
		});

		return `${first} ${joint} ${last}`;
	}

	/** A day of the month, followed by its month when `width` is given, and by its year. */
	private written(date: string, { width, hasYear }: { width: NameWidth | undefined; hasYear: boolean }) {
		const parts = [String(Number(date.slice(8)))];
		if (width) parts.push(this.names.month(date, { width }));
		if (hasYear) parts.push(date.slice(0, 4));

		return parts.join(DATE_WORDS.SPACE);
	}

	private isDistant(date: string) {
		return Math.abs(this.daysUntil(date)) > DATE_DISTANCES.UNDATED_DAYS;
	}
}

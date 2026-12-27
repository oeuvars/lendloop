import { countCalendarDays, parseCalendarDate, shiftCalendarDate } from "@/components/ui/calendar-date";
import { DATE_WORDS } from "@/lib/dates/constants";
import type { DateWriter } from "@/lib/dates/writer";
import { DayPhrases } from "@/lib/loans/day-phrases";
import type { DateRange } from "../../../shared/types";

/**
 * The fourteen-day window of an empty My requests page: the default weekend, the days shown,
 * how a click moves the range, and how the count heading describes it.
 */
export class FreeWindow {
	/** How many days the strip offers from today. */
	static readonly DAY_COUNT = 14;

	private readonly phrases = new DayPhrases();

	/** Every day in the strip, starting with `today`. */
	daysFrom(today: string): string[] {
		return Array.from({ length: FreeWindow.DAY_COUNT }, (_, offset) =>
			shiftCalendarDate(today, { days: offset }),
		);
	}

	/**
	 * The coming Saturday and Sunday. On Saturday it is today and tomorrow; on Sunday it is next
	 * Saturday and Sunday, because this weekend is already half over.
	 */
	comingWeekend(today: string): DateRange {
		const weekday = parseCalendarDate(today).getDay();
		const offset = (6 - weekday + 7) % 7;
		const startDate = shiftCalendarDate(today, { days: offset });

		return { startDate, endDate: shiftCalendarDate(startDate, { days: 1 }) };
	}

	/**
	 * Updates the range after `date` is chosen. A one-day selection extends to a later day inside
	 * the window; any other click starts a fresh single-day selection on `date`.
	 */
	rangeAfter(date: string, { range, today }: { range: DateRange; today: string }): DateRange {
		const days = this.daysFrom(today);
		if (!days.includes(date)) return range;

		if (range.startDate === range.endDate && date > range.startDate) {
			return { startDate: range.startDate, endDate: date };
		}

		return { startDate: date, endDate: date };
	}

	/**
	 * Reads a range from query parameters, or returns undefined if either date is missing, not a
	 * real calendar day, or reversed.
	 */
	rangeFromParams(startDate: string | null, endDate: string | null): DateRange | undefined {
		if (!startDate || !endDate) return undefined;
		if (!this.isCalendarDate(startDate) || !this.isCalendarDate(endDate)) return undefined;
		if (endDate < startDate) return undefined;

		return { startDate, endDate };
	}

	/** "Today", the short month on the first of a month, or the short weekday on other days. */
	dayLabel(date: string, { dates }: { dates: DateWriter }): string {
		if (date === dates.today) return DATE_WORDS.TODAY;
		if (date.endsWith("-01")) return dates.month(date);

		return dates.weekday(date);
	}

	/** "16 tools are free on Saturday and Sunday", with "+" when the query hit its limit. */
	heading({
		count,
		isComplete,
		range,
		dates,
	}: {
		count: number;
		isComplete: boolean;
		range: DateRange;
		dates: DateWriter;
	}): string {
		const when = this.describeRange(range, { dates });
		if (count === 0) return `No tools are free ${when}`;
		const total = `${count}${isComplete ? "" : "+"}`;

		return count === 1 && isComplete ? `1 tool is free ${when}` : `${total} tools are free ${when}`;
	}

	private describeRange(range: DateRange, { dates }: { dates: DateWriter }): string {
		const span = countCalendarDays(range);
		if (span === 1) return this.phrases.on(range.startDate, { dates });
		if (span === 2) {
			const startAhead = dates.daysUntil(range.startDate);
			const endAhead = dates.daysUntil(range.endDate);
			if (startAhead === 0 && endAhead === 1) {
				return `${DATE_WORDS.TODAY.toLowerCase()} and ${DATE_WORDS.TOMORROW}`;
			}
			if (endAhead <= 7) {
				const first =
					startAhead === 1
						? DATE_WORDS.TOMORROW
						: dates.weekday(range.startDate, { width: "long" });
				const second = dates.weekday(range.endDate, { width: "long" });

				return startAhead === 1 ? `${first} and ${second}` : `on ${first} and ${second}`;
			}
		}

		return `from ${dates.long(range)}`;
	}

	private isCalendarDate(value: string): boolean {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
		const parsed = parseCalendarDate(value);
		const year = String(parsed.getFullYear()).padStart(4, "0");
		const month = String(parsed.getMonth() + 1).padStart(2, "0");
		const day = String(parsed.getDate()).padStart(2, "0");

		return `${year}-${month}-${day}` === value;
	}
}

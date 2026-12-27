import { DATE_WORDS } from "@/lib/dates/constants";
import type { DateWriter } from "@/lib/dates/writer";
import { COUNT_WORDS } from "./constants";

/** The parts of a sentence that say how many, how many days, and which. */
export class DayPhrases {
	/** "two" to "ten", and digits for any other count. */
	inWords(count: number) {
		return COUNT_WORDS.WORDS[count - COUNT_WORDS.FIRST] ?? String(count);
	}

	/** "4 days". */
	count(days: number) {
		return `${days} ${days === 1 ? DATE_WORDS.DAY_ONE : DATE_WORDS.DAY_MANY}`;
	}

	/** "4 days late". */
	lateness(daysOverdue: number) {
		return `${this.count(daysOverdue)} late`;
	}

	/** "today", "tomorrow", "on Sunday" or "on 12 January". */
	on(date: string, { dates }: { dates: DateWriter }) {
		const day = dates.deadline(date);
		const isNamedAlone = day === DATE_WORDS.TOMORROW || date === dates.today;

		return isNamedAlone ? day : `on ${day}`;
	}

	/** "today", "by tomorrow", "by Sunday" or "by 12 January". */
	by(date: string, { dates }: { dates: DateWriter }) {
		const day = dates.deadline(date);

		return date === dates.today ? day : `by ${day}`;
	}

	/** "today", "yesterday" or "3 days ago". A moment the server has not dated yet is today. */
	since(at: number | null, { dates }: { dates: DateWriter }) {
		return at === null ? dates.deadline(dates.today) : dates.age(at, { isMidSentence: true });
	}
}

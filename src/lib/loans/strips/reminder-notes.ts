import { shiftCalendarDate } from "@/components/ui/calendar-date";
import type { StripNote, StripNotes } from "@/components/ui/day-strip/types";
import { clock } from "@/lib/clock";
import type { DateWriter } from "@/lib/dates/writer";
import { REMINDER_POLICY } from "../../../../shared/constants";
import type { Loan, LoanActivity } from "../../../../shared/types";
import { REMINDERS } from "../constants";
import type { DayPhrases } from "../day-phrases";

/** The reminders of a late loan: the days they went, and the day of the next one. */
export class ReminderNotes {
	private readonly phrases: DayPhrases;

	constructor({ phrases }: { phrases: DayPhrases }) {
		this.phrases = phrases;
	}

	/** Undefined for a loan that is not late, and for one with no reminder sent and none to come. */
	of(loan: Loan, { dates }: { dates: DateWriter }): StripNotes | undefined {
		if (!loan.isOverdue) return undefined;

		const sent = this.remindersOf(loan).filter(({ status }) => status === "sent");
		const sentDates = [...new Set(sent.map((reminder) => this.dateOf(reminder)))].sort();
		const next = this.nextDate(loan, { today: dates.today });
		const days: StripNote[] = sentDates.map((date) => ({ date, text: REMINDERS.SENT }));
		if (next) days.push({ date: next, text: REMINDERS.NEXT, isQuiet: true });
		if (days.length === 0) return undefined;

		const lines: string[] = [];
		if (sent.length > 0) {
			const subject = sent.length === 1 ? "A reminder" : "Reminders";
			lines.push(`${subject} went on ${dates.list(sentDates)}.`);
		}
		if (next) {
			const subject = this.countedOf(loan).length === 0 ? "first reminder" : "next";
			lines.push(`The ${subject} goes ${this.phrases.on(next, { dates })}.`);
		}

		return { label: REMINDERS.LABEL, days, summary: lines.join("\n") };
	}

	/** The day the next reminder goes, or null when the loan gets no more. */
	nextDate(loan: Loan, { today }: { today: string }) {
		if (!loan.isOverdue) return null;

		const counted = this.countedOf(loan);
		if (counted.length >= REMINDER_POLICY.MAX_REMINDERS) return null;

		const latest = counted.map((reminder) => this.dateOf(reminder)).sort().at(-1);
		const due = latest
			? shiftCalendarDate(latest, { days: REMINDER_POLICY.INTERVAL_DAYS })
			: shiftCalendarDate(loan.endDate, { days: 1 });

		// A run that was missed is made up today.
		return due > today ? due : today;
	}

	private countedOf(loan: Loan) {
		return this.remindersOf(loan).filter(({ status }) => REMINDERS.COUNTED_STATUSES.includes(status));
	}

	private remindersOf({ activity }: Loan) {
		return activity.filter(({ kind }) => kind === "loan.overdue");
	}

	/** Seeded reminders stand for earlier days than the one their row was made on. */
	private dateOf({ sentAt, createdAt }: LoanActivity) {
		return clock.today({ at: sentAt ?? createdAt });
	}
}

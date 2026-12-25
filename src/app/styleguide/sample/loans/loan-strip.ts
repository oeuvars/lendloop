import { shiftCalendarDate } from "@/components/ui/calendar-date";
import type { StripNote, StripNotes } from "@/components/ui/day-strip/types";
import { clock } from "@/lib/clock";
import type { DateWriter } from "@/lib/dates/writer";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import { REMINDER_POLICY } from "../../../../../shared/constants";
import type { IncomingLoan } from "../../../../../shared/types";

/** The bars in words, which is all a screen reader gets of the strip. */
export function describeStrip(loans: IncomingLoan[], { dates }: { dates: DateWriter }) {
	const sentences = loans.map((loan) => {
		const name = neighborNames.describe(loan.borrower);
		const days = dates.long(loan);

		if (loan.status === "requested") return `${name} asks for ${days}.`;
		if (!loan.isOverdue) return `${name} has it for ${days}.`;

		return `${name} had it for ${days} and is ${loanBook.describeLateness(loan.daysOverdue)}.`;
	});

	return sentences.join(" ");
}

/** The reminders of a late loan: the days they went, and the day of the next one. */
export function reminderNotes(loan: IncomingLoan, { dates }: { dates: DateWriter }): StripNotes | undefined {
	if (!loan.isOverdue) return undefined;

	const sent = loan.activity
		.flatMap(({ kind, sentAt }) =>
			kind === "loan.overdue" && sentAt !== null ? [clock.today({ at: sentAt })] : [],
		)
		.sort();
	const last = sent.at(-1);
	if (!last) return undefined;

	const days: StripNote[] = sent.map((date) => ({ date, text: "Sent" }));
	let summary = `${sent.length === 1 ? "A reminder" : "Reminders"} went on ${dates.list(sent)}.`;

	if (sent.length < REMINDER_POLICY.MAX_REMINDERS) {
		const next = shiftCalendarDate(last, { days: REMINDER_POLICY.INTERVAL_DAYS });
		days.push({ date: next, text: "Next", isQuiet: true });
		summary += `\nThe next goes ${dates.deadline(next)}.`;
	}

	return { label: "Reminders", days, summary };
}

import { shiftCalendarDate } from "@/components/ui/calendar-date";
import { STRIP_DAYS } from "@/components/ui/day-strip/constants";
import { StripLayout } from "@/components/ui/day-strip/strip-layout";
import type { StripNotes } from "@/components/ui/day-strip/types";
import type { DateWriter } from "@/lib/dates/writer";
import type { Loan } from "../../../../shared/types";
import type { DayPhrases } from "../day-phrases";
import { sortedBy } from "../order";
import type { LoanPhases } from "../phases";
import type { DrawnLoan, LoanStrip, StripWords } from "../types";
import { LoanBars } from "./loan-bars";
import { ReminderNotes } from "./reminder-notes";

/** The days of a strip, the loans that fall on them, and what it says in sentences. */
export class LoanStrips {
	private readonly phases: LoanPhases;
	private readonly loanBars: LoanBars;
	private readonly reminders: ReminderNotes;

	constructor({ phases, phrases }: { phases: LoanPhases; phrases: DayPhrases }) {
		this.phases = phases;
		this.loanBars = new LoanBars({ phases, phrases });
		this.reminders = new ReminderNotes({ phrases });
	}

	/**
	 * The loans in `about` decide which days show, and `others` are drawn where they fall on those.
	 * With `startDate` the strip is two weeks from that day instead.
	 */
	make<T extends Loan>({
		about,
		others = [],
		startDate,
		dates,
		describe,
	}: {
		about: T[];
		others?: T[];
		startDate?: string;
		dates: DateWriter;
		describe: (loan: T) => StripWords;
	}): LoanStrip {
		const { today } = dates;
		const late = about.find((loan) => loan.isOverdue);
		const notes = late && this.reminders.of(late, { dates });
		const shown = startDate
			? { startDate, dayCount: STRIP_DAYS.FORTNIGHT }
			: this.daysAround(about, { today, notes });
		const lastShown = shiftCalendarDate(shown.startDate, { days: shown.dayCount - 1 });
		const inView = [...about, ...others].filter(
			(loan) => loan.startDate <= lastShown && this.phases.lastDay(loan, { today }) >= shown.startDate,
		);
		const drawn = sortedBy(inView, (loan) => [loan.startDate, loan.requestedAt]).map((loan) => ({
			loan,
			...describe(loan),
		}));

		return {
			label: drawn.map(({ sentence }) => sentence).join(" "),
			startDate: shown.startDate,
			dayCount: shown.dayCount,
			bars: drawn.flatMap(({ loan, label, note }) => this.loanBars.of(loan, { today, label, note })),
			notes,
		};
	}

	/** The bars of a single loan, for a strip that its caller puts together. */
	barsOf(loan: DrawnLoan, { today, label }: { today: string; label?: string }) {
		return this.loanBars.of(loan, { today, label });
	}

	/** The day the next reminder of a late loan goes, or null when it gets no more. */
	nextReminderDate(loan: Loan, { today }: { today: string }) {
		return this.reminders.nextDate(loan, { today });
	}

	private daysAround(loans: Loan[], { today, notes }: { today: string; notes: StripNotes | undefined }) {
		const { startDate, dayCount } = new StripLayout({
			today,
			notes: notes?.days,
			bars: loans.flatMap((loan) => this.loanBars.of(loan, { today })),
		});

		return { startDate, dayCount };
	}
}

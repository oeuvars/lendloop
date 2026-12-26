import { shiftCalendarDate } from "@/components/ui/calendar-date";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import { STRIP_DAYS } from "@/components/ui/day-strip/constants";
import type { DateWriter } from "@/lib/dates/writer";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import { toolFacts } from "@/lib/tool-facts";
import { tools } from "@/lib/tools";
import { REMOVAL_DISPLAY } from "@/lib/tools/constants";
import type { AdminListing, AdminLoan, ToolSummary } from "../../../shared/types";
import { LISTING_WORDS } from "./constants";
import type { ListingRemoval, ListingRow, ListingSituation, ListingStrip } from "./types";

/** What an admin reads about one listing. */
export class ListingReport {
	row({ lender, isOnLoan }: Pick<ToolSummary, "lender" | "isOnLoan">): ListingRow {
		const { label, tone } = STATUS_DISPLAY.TOOL[isOnLoan ? "on-loan" : "available"];

		return { line: neighborNames.describeLender(lender), status: label, tone };
	}

	/** The short facts under the tool's name. */
	specifications({ category, condition, lender }: Pick<ToolSummary, "category" | "condition" | "lender">) {
		return [...toolFacts.of({ category, condition }), `From ${neighborNames.describe(lender)}`];
	}

	/** How many tools a lender lists, in words. */
	toolCount(count: number) {
		if (count === 0) return LISTING_WORDS.NO_TOOLS;

		return count === 1 ? "1 tool" : `${count} tools`;
	}

	/** The open loans in sentences, the first of them as the title. `openLoans` come by first day. */
	situation(
		{ isListed, openLoans }: Pick<AdminListing, "isListed" | "openLoans">,
		{ dates }: { dates: DateWriter },
	): ListingSituation {
		const sentences = openLoans.map((loan) => this.loanSentence(loan, dates));
		const strip = this.strip(openLoans, { today: dates.today, label: sentences.join(" ") });

		if (!isListed) {
			const note = [REMOVAL_DISPLAY.OUTCOME, ...sentences].join(" ");

			return { title: LISTING_WORDS.REMOVED, note, strip };
		}

		const [first, ...others] = sentences;
		if (!first) return { title: LISTING_WORDS.QUIET, strip };

		return { title: first, note: others.length > 0 ? others.join(" ") : undefined, strip };
	}

	removal({ name, openLoans }: Pick<AdminListing, "name" | "openLoans">): ListingRemoval {
		const askers = openLoans
			.filter((loan) => loan.status === "requested")
			.map((loan) => neighborNames.describe(loan.borrower));
		const isAsked = askers.length > 0;
		const who = askers.length > 2 ? `${askers.length} neighbors` : askers.join(" and ");
		const gets = askers.length === 1 ? "gets" : "get";
		const stays = LISTING_WORDS.LOAN_STAYS_OPEN;
		const warning = isAsked
			? `${REMOVAL_DISPLAY.OUTCOME} ${who} ${gets} an email saying no, and you cannot undo it.`
			: LISTING_WORDS.UNASKED_WARNING;
		const isLent = openLoans.some((loan) => loan.status === "approved");

		return {
			title: REMOVAL_DISPLAY.OFFER_TITLE,
			explanation: isAsked
				? `Neighbors no longer see it, and ${who} ${gets} a no. ${stays}`
				: `${REMOVAL_DISPLAY.OUTCOME} ${stays}`,
			action: REMOVAL_DISPLAY.ACTION,
			wayOut: REMOVAL_DISPLAY.KEEP,
			question: tools.removalQuestionFor({ name }),
			warning: isLent ? `${warning} ${stays}` : warning,
			confirmation: isAsked ? `${name} removed. ${who} ${gets} an email.` : `${name} removed.`,
		};
	}

	private loanSentence(loan: AdminLoan, dates: DateWriter) {
		const name = neighborNames.describe(loan.borrower);
		const phase = loanBook.phaseOf(loan, { today: dates.today });

		if (phase === "late") return `${name} is ${loanBook.describeLateness(loan.daysOverdue)}.`;
		if (phase === "requested") return `${name} has asked for ${dates.long(loan)}.`;
		if (phase === "booked") return `${name} has it booked for ${dates.long(loan)}.`;

		return `${name} has it until ${dates.deadline(loan.endDate)}.`;
	}

	/**
	 * The days end after the last loan there is room for: the first, and every later one that ends
	 * within the fortnight the first starts. A loan further off would push the first out of view.
	 */
	private strip(
		[first, ...later]: AdminLoan[],
		{ today, label }: { today: string; label: string },
	): ListingStrip | null {
		if (!first) return null;

		// A late loan goes on until today.
		const lastDayOf = (loan: AdminLoan) => (loan.isOverdue ? today : loan.endDate);
		const fortnightEnd = shiftCalendarDate(first.startDate, { days: STRIP_DAYS.FORTNIGHT - 1 });
		const last = later
			.map(lastDayOf)
			.filter((day) => day <= fortnightEnd)
			.reduce((latest, day) => (day > latest ? day : latest), lastDayOf(first));
		// A free day after the last loan, unless that would cost the fortnight the first day of the first.
		const end = last === fortnightEnd ? last : shiftCalendarDate(last, { days: 1 });
		const isWeek = first.startDate >= shiftCalendarDate(end, { days: 1 - STRIP_DAYS.WEEK });
		const dayCount = isWeek ? STRIP_DAYS.WEEK : STRIP_DAYS.FORTNIGHT;

		return { label, startDate: shiftCalendarDate(end, { days: 1 - dayCount }), dayCount };
	}
}

export const listingReport = new ListingReport();

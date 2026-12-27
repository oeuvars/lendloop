import { DATE_WORDS } from "@/lib/dates/constants";
import type { DateWriter } from "@/lib/dates/writer";
import { neighborNames } from "@/lib/neighbors";
import { LIST_FORMAT } from "../constants";
import type { DayPhrases } from "../day-phrases";
import { sortedBy } from "../order";
import type { LoanPhases } from "../phases";
import { HOME_LIMITS, HOME_SENTENCES } from "./constants";
import type { HomeOrder } from "./home-order";
import type { HomeDay, OwnLoan } from "./types";

/** The sentence that heads the day, and the line about late tools under it. */
export class HomeHeadline {
	private readonly phases: LoanPhases;
	private readonly phrases: DayPhrases;
	private readonly order: HomeOrder;
	private readonly lists = new Intl.ListFormat(LIST_FORMAT.LOCALE);

	constructor({ phases, phrases, order }: { phases: LoanPhases; phrases: DayPhrases; order: HomeOrder }) {
		this.phases = phases;
		this.phrases = phrases;
		this.order = order;
	}

	/** What the day holds, from the loans that are open. The first case that applies says it. */
	sentence(loans: OwnLoan[], { dates }: { dates: DateWriter }) {
		return (
			this.aboutLate(loans, { dates }) ??
			this.aboutRequests(loans) ??
			this.aboutHandovers(loans, { dates }) ??
			this.aboutOwnRequests(loans) ??
			HOME_SENTENCES.NOTHING_WAITS
		);
	}

	/** The tools a sentence about late loans means, or null when it speaks of none. */
	lateTools(loans: OwnLoan[], { dates }: { dates: DateWriter }): HomeDay["lateTools"] {
		const late = this.late(loans, { dates });
		const [longest] = late;
		if (!longest) return null;

		const { tool, endDate } = longest.loan;
		const words =
			late.length === 1
				? `${tool.name}, due back ${dates.long({ startDate: endDate, endDate })}`
				: this.listed(late.map(({ loan }) => loan.tool.name));

		return { words, own: longest };
	}

	/**
	 * The late loans the sentence speaks of, the longest first: those of the person's tools, and without
	 * any of them those the person is late with. A tool stands in it once, by its loan that is late the
	 * longest.
	 */
	private late(loans: OwnLoan[], { dates }: { dates: DateWriter }) {
		const { today } = dates;
		const late = this.order.byUrgency(
			loans.filter(({ loan }) => this.phases.phaseOf(loan, { today }) === "late"),
			{ today },
		);
		const lent = late.filter(({ party }) => party === "lender");
		const meant = lent.length > 0 ? lent : late;

		return meant.filter(
			({ loan }, index) => meant.findIndex((other) => other.loan.tool.toolId === loan.tool.toolId) === index,
		);
	}

	private aboutLate(loans: OwnLoan[], { dates }: { dates: DateWriter }) {
		const late = this.late(loans, { dates });
		const [first] = late;
		if (!first) return null;

		if (first.party === "lender") {
			return late.length === 1
				? `${first.loan.borrower.firstName} is ${this.lateness(first.loan.daysOverdue)}.`
				: `${this.opening(late.length)} of your tools are late.`;
		}

		return late.length === 1
			? `You are ${this.lateness(first.loan.daysOverdue)}.`
			: `You are late with ${this.phrases.inWords(late.length)} tools.`;
	}

	/** "4 days late", the number held to its unit, so that a headline of two lines does not part them. */
	private lateness(daysOverdue: number) {
		return this.phrases.lateness(daysOverdue).replace(" ", DATE_WORDS.SPACE);
	}

	private aboutRequests(loans: OwnLoan[]) {
		const requests = loans.flatMap((own) =>
			own.party === "lender" && own.loan.status === "requested" ? [own.loan] : [],
		);
		const [first] = requests;
		if (!first) return null;
		if (requests.length === 1) return `${first.borrower.firstName} waits for your answer.`;

		// Two requests under one name may come from one person, so they are counted as requests.
		const names = new Set(requests.map((request) => neighborNames.describe(request.borrower)));
		const waiting = names.size < requests.length ? "requests" : "neighbors";

		return `${this.opening(requests.length)} ${waiting} wait for your answer.`;
	}

	/** About the nearest day with an agreed handover. Asked once no loan is late. */
	private aboutHandovers(loans: OwnLoan[], { dates }: { dates: DateWriter }) {
		const { today } = dates;
		const handovers = sortedBy(
			loans
				.filter(({ loan }) => loan.status === "approved")
				.map((own) => ({ own, date: this.phases.handoverDate(own.loan, { today }) })),
			({ date }) => [date],
		);
		const [first] = handovers;
		if (!first) return null;

		const on = this.phrases.on(first.date, { dates });
		const count = handovers.filter(({ date }) => date === first.date).length;
		if (count > 1) return `${this.opening(count)} tools change hands ${on}.`;

		const { own } = first;
		const isToPickUp = this.phases.isToPickUp(own.loan, { today });
		if (own.party === "borrower") return `You ${isToPickUp ? "pick up a tool" : "give a tool back"} ${on}.`;

		const { firstName } = own.loan.borrower;

		return `${firstName} ${isToPickUp ? "picks up a tool" : "brings a tool back"} ${on}.`;
	}

	private aboutOwnRequests(loans: OwnLoan[]) {
		const requests = loans.flatMap((own) =>
			own.party === "borrower" && own.loan.status === "requested" ? [own.loan] : [],
		);
		const [first] = requests;
		if (!first) return null;

		return requests.length === 1
			? `You wait for an answer from ${first.lender.firstName}.`
			: `You wait for ${this.phrases.inWords(requests.length)} answers.`;
	}

	/** A count as the first word of a sentence, "Two" or "11". */
	private opening(count: number) {
		const words = this.phrases.inWords(count);

		return words.charAt(0).toUpperCase() + words.slice(1);
	}

	/** "Jigsaw and Car ramps", or for more than the line holds "Jigsaw, Car ramps and 2 more". */
	private listed(names: string[]) {
		if (names.length <= HOME_LIMITS.LATE_ITEMS) return this.lists.format(names);

		const named = names.slice(0, HOME_LIMITS.LATE_ITEMS - 1);

		return this.lists.format([...named, `${names.length - named.length} more`]);
	}
}

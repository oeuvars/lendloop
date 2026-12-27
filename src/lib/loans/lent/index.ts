import type { DateWriter } from "@/lib/dates/writer";
import { neighborNames } from "@/lib/neighbors";
import { toolFacts } from "@/lib/tool-facts";
import type { IncomingLoan } from "../../../../shared/types";
import { LENDER_ENDINGS, LIST_FORMAT, REQUEST_NOTES, TIMES_LENT } from "../constants";
import type { DayPhrases } from "../day-phrases";
import type { LoanPhases } from "../phases";
import type { LoanStrips } from "../strips";
import type { LoanSummary, OpenRequests, PendingRequest, RequestGroup, StripWords } from "../types";
import { PastLoans } from "./past-loans";
import { RequestRivals } from "./request-rivals";

/** What the lender of a tool reads about its loans. */
export class LentLoans {
	private readonly phases: LoanPhases;
	private readonly phrases: DayPhrases;
	private readonly strips: LoanStrips;
	private readonly rivals = new RequestRivals();
	private readonly pastLoans: PastLoans;
	private readonly lists = new Intl.ListFormat(LIST_FORMAT.LOCALE);

	constructor({ phases, phrases, strips }: { phases: LoanPhases; phrases: DayPhrases; strips: LoanStrips }) {
		this.phases = phases;
		this.phrases = phrases;
		this.strips = strips;
		this.pastLoans = new PastLoans({ phrases });
	}

	/** Every request that waits for the tool of `loan`, which is one of them. */
	openRequests({
		loan,
		loans,
		dates,
	}: {
		loan: IncomingLoan;
		loans: IncomingLoan[];
		dates: DateWriter;
	}): OpenRequests {
		const groups = this.rivals.groups(loan, { loans });
		const everyRequest = groups.flat();
		const specifications = toolFacts.of(loan.tool);
		specifications.push(this.describeTimesLent(loan.tool.timesLent));

		return {
			specifications,
			groups: groups.map((group): RequestGroup => {
				const requests = group.map((request) => ({
					loan: request,
					shortName: this.shortName(request, { among: everyRequest }),
					pastLoans: this.pastLoans.describe(request, { loans, dates }),
				}));

				return {
					title: this.describeRequests(requests, { dates }),
					strip: this.strips.make({
						about: group,
						others: this.openLoans(loans, { toolId: loan.tool.toolId, except: group }),
						startDate: this.rivals.stripStart(group),
						dates,
						describe: (drawn) => this.stripWords(drawn, { dates }),
					}),
					requests,
					note: this.describeAnswer(requests),
				};
			}),
		};
	}

	/** Any loan of the lender that does not wait for an answer. */
	summary({
		loan,
		loans,
		dates,
	}: {
		loan: IncomingLoan;
		loans: IncomingLoan[];
		dates: DateWriter;
	}): LoanSummary {
		const isClosed = this.phases.phaseOf(loan, { today: dates.today }) === "closed";

		return {
			specifications: toolFacts.of(loan.tool),
			subtitle: null,
			...this.describeStanding(loan, { dates }),
			strip: isClosed
				? null
				: this.strips.make({
						about: [loan],
						others: this.openLoans(loans, { toolId: loan.tool.toolId, except: [loan] }),
						dates,
						describe: (drawn) => this.stripWords(drawn, { dates }),
					}),
		};
	}

	/** What the lender knows of the person who sent `request`, in one sentence. */
	borrowerSentence(request: IncomingLoan, context: { loans: IncomingLoan[]; dates: DateWriter }) {
		return this.pastLoans.sentenceAbout(request, context);
	}

	/**
	 * Two or more requests for one tool in one sentence, where `request` is the first of them by day. It is
	 * the title of the first group that shares days, or else it says that the days differ.
	 */
	requestsSentence(
		request: IncomingLoan,
		{ loans, dates }: { loans: IncomingLoan[]; dates: DateWriter },
	) {
		const groups = this.rivals.groups(request, { loans });
		const everyRequest = groups.flat();
		const named = (group: IncomingLoan[]) =>
			group.map((loan) => ({ loan, shortName: this.shortName(loan, { among: everyRequest }) }));
		const shared = groups.find((group) => group.length > 1);
		if (shared) return this.describeRequests(named(shared), { dates });

		const names = named(everyRequest).map(({ shortName }) => shortName);

		return `${this.lists.format(names)} ${REQUEST_NOTES.DIFFERENT_DAYS}`;
	}

	/** What became of a request that no longer waits. A loan that has been returned since was approved. */
	outcomeSentence(request: IncomingLoan, { dates }: { dates: DateWriter }) {
		const isApproved = request.status === "approved" || request.status === "returned";

		return isApproved ? `Approved for ${dates.long(request)}.` : this.describeEnding(request, { dates });
	}

	requestAfter(loan: IncomingLoan, { loans }: { loans: IncomingLoan[] }) {
		return this.rivals.after(loan, { loans });
	}

	private openLoans(
		loans: IncomingLoan[],
		{ toolId, except }: { toolId: IncomingLoan["tool"]["toolId"]; except: IncomingLoan[] },
	) {
		return loans.filter(
			(loan) =>
				loan.tool.toolId === toolId &&
				(loan.status === "requested" || loan.status === "approved") &&
				!except.some((other) => other.loanId === loan.loanId),
		);
	}

	private describeTimesLent(timesLent: number) {
		if (timesLent === 0) return TIMES_LENT.NEVER;
		if (timesLent === 1) return TIMES_LENT.ONCE;

		return `Lent ${timesLent} times`;
	}

	/** The first name, unless another of the requests comes from somebody with the same one. */
	private shortName({ loanId, borrower }: IncomingLoan, { among }: { among: IncomingLoan[] }) {
		const isShared = among.some(
			(other) => other.loanId !== loanId && other.borrower.firstName === borrower.firstName,
		);

		return isShared ? neighborNames.describe(borrower) : borrower.firstName;
	}

	private describeRequests(
		requests: Pick<PendingRequest, "loan" | "shortName">[],
		{ dates }: { dates: DateWriter },
	) {
		const [first, second] = requests;
		if (!second) return `${first.shortName} wants it for ${dates.length(first.loan)}.`;

		if (requests.length === 2) {
			const shared = this.rivals.sharedDays(first.loan, second.loan);

			return `${first.shortName} and ${second.shortName} both want ${dates.long(shared)}.`;
		}

		return `${this.lists.format(requests.map(({ shortName }) => shortName))} want some of the same days.`;
	}

	/** What the two buttons under the requests of a group do. */
	private describeAnswer(requests: PendingRequest[]) {
		if (requests.length === 1) return `${requests[0].shortName} gets an email with your answer.`;

		return requests.length === 2 ? REQUEST_NOTES.PAIR : REQUEST_NOTES.SEVERAL;
	}

	private describeStanding(
		loan: IncomingLoan,
		{ dates }: { dates: DateWriter },
	): Pick<LoanSummary, "title" | "note"> {
		const { firstName } = loan.borrower;

		switch (this.phases.phaseOf(loan, { today: dates.today })) {
			case "booked":
				return {
					title: `${firstName} picks it up ${this.phrases.on(loan.startDate, { dates })}.`,
					note: `Marking it returned before then calls the loan off, and ${firstName} gets an email.`,
				};
			case "out":
				return {
					title: `${firstName} brings it back ${this.phrases.by(loan.endDate, { dates })}.`,
					note: this.describeReturnEmail(firstName),
				};
			case "late": {
				const isReminding = this.strips.nextReminderDate(loan, { today: dates.today }) !== null;

				return {
					title: `${firstName} is ${this.phrases.lateness(loan.daysOverdue)}.`,
					note: isReminding
						? `Marking it returned stops the reminders, and ${firstName} gets an email.`
						: this.describeReturnEmail(firstName),
				};
			}
			default:
				return { title: this.describeEnding(loan, { dates }), note: null };
		}
	}

	/** What marking a loan returned does when there is no reminder to stop. */
	private describeReturnEmail(firstName: string) {
		return `Marking it returned sends ${firstName} an email.`;
	}

	private describeEnding(loan: IncomingLoan, { dates }: { dates: DateWriter }) {
		const { firstName } = loan.borrower;

		if (this.phases.isCalledOff(loan, { today: dates.today })) return LENDER_ENDINGS.CALLED_OFF;
		if (loan.status === "returned") {
			return `${firstName} returned it ${this.phrases.since(loan.returnedAt, { dates })}.`;
		}
		if (loan.status === "cancelled") {
			return `${firstName} cancelled this ${loan.decidedAt === null ? "request" : "loan"}.`;
		}

		return loan.status === "expired" ? LENDER_ENDINGS.EXPIRED : LENDER_ENDINGS.DECLINED;
	}

	private stripWords(loan: IncomingLoan, { dates }: { dates: DateWriter }): StripWords {
		const name = neighborNames.describe(loan.borrower);
		const days = dates.long(loan);
		const label = name;

		switch (this.phases.phaseOf(loan, { today: dates.today })) {
			case "requested":
				return { label, sentence: `${name} asks for ${days}.` };
			case "booked":
				return { label, sentence: `${name} has it booked for ${days}.` };
			case "late": {
				const lateness = this.phrases.lateness(loan.daysOverdue);

				return { label, sentence: `${name} had it for ${days} and is ${lateness}.` };
			}
			default:
				return { label, sentence: `${name} has it for ${days}.` };
		}
	}
}

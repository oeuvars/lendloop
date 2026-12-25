import type { DateWriter } from "@/lib/dates/writer";
import { neighborNames } from "@/lib/neighbors";
import type { BorrowedLoan, IncomingLoan, Loan } from "../../../../shared/types";
import { QUEUE_GROUPS } from "../constants";
import type { DayPhrases } from "../day-phrases";
import { sortedBy } from "../order";
import type { LoanPhases } from "../phases";
import type { LoanQueue, LoanRow } from "../types";
import type { LoanRows } from "./loan-rows";

/** A loan of either side, with the name of the person on the other one. */
interface HomeLoan {
	loan: Loan;
	name: string;
	isLent: boolean;
}

/** Everything that waits for a person or is coming, from what they lend and what they borrow. */
export class HomeQueue {
	private readonly phases: LoanPhases;
	private readonly phrases: DayPhrases;
	private readonly rows: LoanRows;

	constructor({ phases, phrases, rows }: { phases: LoanPhases; phrases: DayPhrases; rows: LoanRows }) {
		this.phases = phases;
		this.phrases = phrases;
		this.rows = rows;
	}

	of({
		incoming,
		borrowed,
		dates,
	}: {
		incoming: IncomingLoan[];
		borrowed: BorrowedLoan[];
		dates: DateWriter;
	}): LoanQueue {
		const both: HomeLoan[] = [
			...incoming.map((loan) => ({ loan, name: neighborNames.describe(loan.borrower), isLent: true })),
			...borrowed.map((loan) => ({ loan, name: neighborNames.describe(loan.lender), isLent: false })),
		];
		const queue = this.rows.queue([
			{ title: QUEUE_GROUPS.LATE.title, rows: this.late(both, { dates }) },
			{ title: QUEUE_GROUPS.TO_ANSWER.title, rows: this.toAnswer(incoming, { dates }) },
			{ title: QUEUE_GROUPS.COMING_UP.title, rows: this.comingUp(both, { dates }) },
			{ title: QUEUE_GROUPS.WAITING.title, rows: this.waiting(borrowed, { dates }) },
		]);
		if (queue.ids.length > 0) return queue;

		const { TO_ANSWER, COMING_UP, WAITING } = QUEUE_GROUPS;

		return {
			groups: [TO_ANSWER, COMING_UP, WAITING].map(({ title, note }) => ({ title, note, rows: [] })),
			ids: [],
		};
	}

	/** Most days first. */
	private late(loans: HomeLoan[], { dates }: { dates: DateWriter }) {
		const late = loans.filter(({ loan }) => this.phases.phaseOf(loan, { today: dates.today }) === "late");

		return sortedBy(late, ({ loan }) => [-loan.daysOverdue, loan.tool.name]).map(({ loan, name, isLent }) =>
			this.rows.make(loan, {
				line: isLent ? name : `Give back to ${name}`,
				status: this.phrases.count(loan.daysOverdue),
				tone: "alert",
			}),
		);
	}

	/** One row for each tool, by the first day asked for. */
	private toAnswer(incoming: IncomingLoan[], { dates }: { dates: DateWriter }): LoanRow[] {
		const requestsByTool = new Map<string, IncomingLoan[]>();
		const requests = incoming.filter((loan) => loan.status === "requested");

		for (const request of sortedBy(requests, (loan) => [loan.startDate, loan.requestedAt])) {
			const { toolId } = request.tool;
			requestsByTool.set(toolId, [...(requestsByTool.get(toolId) ?? []), request]);
		}

		return sortedBy([...requestsByTool.values()], ([first]) => [first.startDate, first.tool.name]).map(
			(forTool) => {
				const [first] = forTool;
				const names = new Set(forTool.map((loan) => neighborNames.describe(loan.borrower)));
				const row = this.rows.make(first, {
					line: [...names].join(", "),
					status: forTool.length === 1 ? dates.short(first) : `${forTool.length} requests`,
				});

				return { ...row, loanIds: forTool.map((loan) => loan.loanId) };
			},
		);
	}

	/** What is to hand over or take back, by the day it happens. */
	private comingUp(loans: HomeLoan[], { dates }: { dates: DateWriter }) {
		const { today } = dates;
		const coming = loans.filter(({ loan }) => {
			const phase = this.phases.phaseOf(loan, { today });

			return phase === "booked" || phase === "out";
		});

		return sortedBy(coming, ({ loan }) => [this.phases.nextDate(loan, { today }), loan.tool.name]).map(
			({ loan, name, isLent }) => {
				const isBooked = this.phases.phaseOf(loan, { today }) === "booked";
				const lentLine = isBooked ? `${name} picks it up` : `${name} brings it back`;
				const borrowedLine = isBooked ? `Pick up from ${name}` : `Give back to ${name}`;

				return this.rows.make(loan, {
					line: isLent ? lentLine : borrowedLine,
					status: dates.day(this.phases.nextDate(loan, { today })),
				});
			},
		);
	}

	private waiting(borrowed: BorrowedLoan[], { dates }: { dates: DateWriter }) {
		const requests = borrowed.filter((loan) => loan.status === "requested");

		return sortedBy(requests, (loan) => [loan.startDate, loan.tool.name]).map((loan) =>
			this.rows.make(loan, {
				line: `You asked ${neighborNames.describe(loan.lender)}`,
				status: dates.short(loan),
			}),
		);
	}
}

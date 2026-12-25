import type { DateWriter } from "@/lib/dates/writer";
import type { BorrowedLoan, IncomingLoan } from "../../../../shared/types";
import type { DayPhrases } from "../day-phrases";
import type { LoanPhases } from "../phases";
import { HomeQueue } from "./home-queue";
import { IncomingQueue } from "./incoming-queue";
import { LoanRows } from "./loan-rows";
import { RequestQueue } from "./request-queue";

/** The three lists of loans. */
export class LoanQueues {
	private readonly homeQueue: HomeQueue;
	private readonly incomingQueue: IncomingQueue;
	private readonly requestQueue: RequestQueue;

	constructor({ phases, phrases }: { phases: LoanPhases; phrases: DayPhrases }) {
		const rows = new LoanRows({ phases, phrases });
		this.homeQueue = new HomeQueue({ phases, phrases, rows });
		this.incomingQueue = new IncomingQueue({ phases, rows });
		this.requestQueue = new RequestQueue({ phases, rows });
	}

	home(lists: { incoming: IncomingLoan[]; borrowed: BorrowedLoan[]; dates: DateWriter }) {
		return this.homeQueue.of(lists);
	}

	incoming(list: { loans: IncomingLoan[]; dates: DateWriter }) {
		return this.incomingQueue.of(list);
	}

	requests(list: { loans: BorrowedLoan[]; dates: DateWriter }) {
		return this.requestQueue.of(list);
	}
}

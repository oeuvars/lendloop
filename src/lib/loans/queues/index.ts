import type { DateWriter } from "@/lib/dates/writer";
import type { BorrowedLoan, IncomingLoan } from "../../../../shared/types";
import type { DayPhrases } from "../day-phrases";
import type { LoanPhases } from "../phases";
import { IncomingQueue } from "./incoming-queue";
import { LoanRows } from "./loan-rows";
import { RequestQueue } from "./request-queue";

/** The two lists of loans, one for each side. */
export class LoanQueues {
	private readonly incomingQueue: IncomingQueue;
	private readonly requestQueue: RequestQueue;

	constructor({ phases, phrases }: { phases: LoanPhases; phrases: DayPhrases }) {
		const rows = new LoanRows({ phases, phrases });
		this.incomingQueue = new IncomingQueue({ phases, rows });
		this.requestQueue = new RequestQueue({ phases, rows });
	}

	incoming(list: { loans: IncomingLoan[]; dates: DateWriter }) {
		return this.incomingQueue.of(list);
	}

	requests(list: { loans: BorrowedLoan[]; dates: DateWriter }) {
		return this.requestQueue.of(list);
	}
}

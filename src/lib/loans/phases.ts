import { clock } from "@/lib/clock";
import type { Loan } from "../../../shared/types";
import type { LoanPhase } from "./types";

/** Where a loan stands, and the days that follow from it. */
export class LoanPhases {
	phaseOf(
		{ status, isOverdue, startDate }: Pick<Loan, "status" | "isOverdue" | "startDate">,
		{ today }: { today: string },
	): LoanPhase {
		if (status === "requested") return "requested";
		if (status !== "approved") return "closed";
		if (isOverdue) return "late";

		return startDate > today ? "booked" : "out";
	}

	/** A loan that still waits for an answer or for its end. */
	isOpen({ status }: Pick<Loan, "status">) {
		return status === "requested" || status === "approved";
	}

	/**
	 * A loan that is agreed and not with the borrower yet. Its first day is ahead, or it is today and not
	 * also the last: a loan of one day that is today counts as out, because it comes back today.
	 */
	isToPickUp(
		loan: Pick<Loan, "status" | "isOverdue" | "startDate" | "endDate">,
		{ today }: { today: string },
	) {
		const phase = this.phaseOf(loan, { today });
		if (phase !== "out") return phase === "booked";

		return loan.startDate === today && loan.endDate > today;
	}

	/**
	 * The day the tool of a loan next changes hands. For a request it is the first day asked for, and for a
	 * late loan the day it was due.
	 */
	handoverDate(
		loan: Pick<Loan, "status" | "isOverdue" | "startDate" | "endDate">,
		{ today }: { today: string },
	) {
		return this.isToPickUp(loan, { today }) ? loan.startDate : this.nextDate(loan, { today });
	}

	/** The day that matters next: the first day of a loan that has not started, else the last. */
	nextDate(loan: Pick<Loan, "status" | "isOverdue" | "startDate" | "endDate">, { today }: { today: string }) {
		const phase = this.phaseOf(loan, { today });

		return phase === "requested" || phase === "booked" ? loan.startDate : loan.endDate;
	}

	/** The last day a loan takes. A late one still takes today. */
	lastDay({ isOverdue, endDate }: Pick<Loan, "isOverdue" | "endDate">, { today }: { today: string }) {
		return isOverdue ? today : endDate;
	}

	/** Marked returned before its first day, so the tool never went out. */
	isCalledOff(
		{ status, returnedAt, startDate }: Pick<Loan, "status" | "returnedAt" | "startDate">,
		{ today }: { today: string },
	) {
		if (status !== "returned") return false;
		// A return shows in the list before the server dates it, and it happened today.
		const returnedDate = returnedAt === null ? today : clock.today({ at: returnedAt });

		return returnedDate < startDate;
	}
}

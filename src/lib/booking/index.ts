import { LOAN_POLICY } from "../../../shared/constants";
import type { BorrowedLoan, DateRange, ToolSummary } from "../../../shared/types";
import type { DateProblem, RequestBlocker } from "./types";

/** Rules for asking to borrow a tool. The server checks them again. */
export class Booking {
	/** Why this person cannot ask for this tool at all, or null when they can. */
	blockerFor({
		tool,
		loans,
	}: {
		tool: Pick<ToolSummary, "toolId" | "isOwn">;
		loans: Pick<BorrowedLoan, "tool" | "status" | "startDate" | "endDate">[];
	}): RequestBlocker | null {
		if (tool.isOwn) return { kind: "own-tool" };

		const waiting = loans.filter((loan) => loan.status === "requested");
		const forThisTool = waiting.find((loan) => loan.tool.toolId === tool.toolId);
		if (forThisTool) {
			const { startDate, endDate } = forThisTool;

			return { kind: "already-requested", dates: { startDate, endDate } };
		}

		return waiting.length >= LOAN_POLICY.MAX_OPEN_REQUESTS ? { kind: "too-many-requests" } : null;
	}

	/** What is wrong with a chosen range, which can go stale while the page stays open. */
	problemWith({
		range,
		today,
		bookedRanges,
	}: {
		range: DateRange | undefined;
		today: string;
		bookedRanges: DateRange[];
	}): DateProblem | null {
		if (!range) return "missing";
		if (range.startDate < today) return "passed";

		const isBooked = bookedRanges.some(
			(booked) => range.startDate <= booked.endDate && booked.startDate <= range.endDate,
		);

		return isBooked ? "booked" : null;
	}
}

export const booking = new Booking();

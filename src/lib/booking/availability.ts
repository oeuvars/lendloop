import { STATUS_DISPLAY } from "@/components/ui/constants";
import { ROW_STATUS_WORDS } from "./constants";
import type { RowFacts, RowStatus } from "./types";

/** What a row about a tool says of when the person can have it. */
export class Availability {
	/** The first that applies: they have it, they asked for it, it is free, it is due back, it is late. */
	of({ tool, loans, dates }: RowFacts): RowStatus {
		const own = loans.filter((loan) => loan.tool.toolId === tool.toolId);
		// Without a due date the tool is out late, on this loan or an earlier one, so only a late loan of
		// the person's own says that it is with them.
		const isHeld = own.some(
			(loan) =>
				loan.status === "approved" &&
				loan.startDate <= dates.today &&
				(loan.isOverdue || tool.dueDate !== null),
		);
		if (isHeld) return { status: ROW_STATUS_WORDS.HELD, tone: "normal" };

		if (own.some((loan) => loan.status === "requested")) {
			const { label, tone } = STATUS_DISPLAY.LOAN.requested;

			return { status: label, tone };
		}

		if (tool.isOnLoan && tool.dueDate !== null) {
			return { status: `${ROW_STATUS_WORDS.BACK} ${dates.day(tool.dueDate)}`, tone: "normal" };
		}

		const { label, tone } = STATUS_DISPLAY.TOOL[tool.isOnLoan ? "on-loan" : "available"];

		return { status: label, tone };
	}
}

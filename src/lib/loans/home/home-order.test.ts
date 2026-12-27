import { describe, expect, it } from "vitest";
import { LoanPhases } from "../phases";
import { makeIncomingLoan, makeOwnBorrowedLoan, makeOwnLentLoan, momentOn } from "../test-loans";
import { HomeOrder } from "./home-order";

describe("HomeOrder", () => {
	const order = new HomeOrder({ phases: new LoanPhases() });
	const today = "2027-01-08";

	it("groups the waiting requests by tool, the tools by their first day and then by name", () => {
		const incoming = [
			makeIncomingLoan("drill-last", { startDate: "2027-01-14", endDate: "2027-01-15" }),
			makeIncomingLoan("drill-asked-later", { startDate: "2027-01-12" }),
			makeIncomingLoan("drill-asked-first", { startDate: "2027-01-12", requestedAt: momentOn("2027-01-06") }),
			makeIncomingLoan("saw", { tool: "Saw", startDate: "2027-01-11" }),
			makeIncomingLoan("axe", { tool: "Axe", startDate: "2027-01-12" }),
			makeIncomingLoan("agreed", { tool: "Vice", status: "approved" }),
		];

		expect(order.requestsByTool(incoming).map((requests) => requests.map(({ loanId }) => loanId))).toEqual([
			["saw"],
			["axe"],
			["drill-asked-first", "drill-asked-later", "drill-last"],
		]);
	});

	it("puts late loans first and the others by the day the tool changes hands", () => {
		const late = { status: "approved", startDate: "2027-01-01", endDate: "2027-01-04", isOverdue: true } as const;
		const loans = [
			makeOwnBorrowedLoan("asked-adze", { tool: "Adze", startDate: "2027-01-10" }),
			makeOwnBorrowedLoan("booked-tape", { tool: "Tape", status: "approved", startDate: "2027-01-10" }),
			makeOwnBorrowedLoan("asked-plane", { tool: "Plane", startDate: "2027-01-09" }),
			makeOwnLentLoan("out-zed", {
				tool: "Zed",
				status: "approved",
				startDate: "2027-01-06",
				endDate: "2027-01-09",
			}),
			makeOwnLentLoan("picked-up-today", { tool: "Vice", status: "approved", startDate: "2027-01-08" }),
			makeOwnLentLoan("late-axe", { ...late, tool: "Axe", daysOverdue: 1 }),
			makeOwnLentLoan("late-torch", { ...late, tool: "Torch", daysOverdue: 4 }),
			makeOwnBorrowedLoan("late-ramps", { ...late, tool: "Car ramps", daysOverdue: 4 }),
		];

		expect(order.byUrgency(loans, { today }).map(({ loan }) => loan.loanId)).toEqual([
			"late-ramps",
			"late-torch",
			"late-axe",
			"picked-up-today",
			"out-zed",
			"asked-plane",
			"booked-tape",
			"asked-adze",
		]);
	});
});

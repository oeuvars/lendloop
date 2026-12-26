import { describe, expect, it } from "vitest";
import type { Id } from "../../../convex/_generated/dataModel";
import type { BorrowedLoan, IncomingLoan, Loan } from "../../../shared/types";
import { LoanUpdates } from "./updates";

describe("LoanUpdates", () => {
	const updates = new LoanUpdates();

	function loan(id: string, changes: Partial<Loan> = {}): Loan {
		return {
			loanId: id as Id<"loans">,
			tool: { toolId: "drill" as Id<"tools">, name: "Drill", category: "power-tools", condition: "good", isListed: true, photo: null },
			startDate: "2027-01-10",
			endDate: "2027-01-14",
			status: "requested",
			isOverdue: false,
			daysOverdue: 0,
			requestedAt: 0,
			decidedAt: null,
			returnedAt: null,
			activity: [],
			...changes,
		};
	}

	function incoming(id: string, changes: Partial<Loan> = {}): IncomingLoan {
		const base = loan(id, changes);
		return {
			...base,
			tool: { ...base.tool, timesLent: 0 },
			borrower: {
				firstName: "Asha",
				lastInitial: "K",
				email: null,
				history: { returnedCount: 0, returnedLateCount: 0 },
				currentLoanIds: [],
			},
		};
	}

	function borrowed(id: string, changes: Partial<BorrowedLoan> = {}): BorrowedLoan {
		return {
			...loan(id),
			lender: { firstName: "Ravi", lastInitial: "S", isTrustedLender: false, email: "ravi@example.com" },
			canCancel: true,
			...changes,
		};
	}

	const statuses = (loans: Loan[]) => loans.map(({ status }) => status);

	it("declines the requests that share a day with the approved one, both ends included", () => {
		const loans = [
			incoming("approved"),
			incoming("shares-first-day", { startDate: "2027-01-07", endDate: "2027-01-10" }),
			incoming("shares-last-day", { startDate: "2027-01-14", endDate: "2027-01-18" }),
			incoming("ends-before", { startDate: "2027-01-07", endDate: "2027-01-09" }),
			incoming("starts-after", { startDate: "2027-01-15", endDate: "2027-01-18" }),
			incoming("other-tool", { tool: { toolId: "saw" as Id<"tools">, name: "Saw", category: "other", condition: "good", isListed: true, photo: null } }),
			incoming("closed", { status: "cancelled" }),
		];

		expect(statuses(updates.withApproval({ loans, loanId: "approved" }))).toEqual([
			"approved",
			"declined",
			"declined",
			"requested",
			"requested",
			"requested",
			"cancelled",
		]);
		expect(loans[0].status).toBe("requested");
	});

	it("changes nothing when the request to approve is no longer waiting", () => {
		const loans = [incoming("withdrawn", { status: "cancelled" }), incoming("rival")];

		expect(updates.withApproval({ loans, loanId: "withdrawn" })).toBe(loans);
	});

	it("declines only the chosen request, and only while it waits", () => {
		const loans = [incoming("first"), incoming("second")];

		expect(statuses(updates.withDecline({ loans, loanId: "first" }))).toEqual(["declined", "requested"]);
		expect(
			statuses(updates.withDecline({ loans: [incoming("first", { status: "cancelled" })], loanId: "first" })),
		).toEqual(["cancelled"]);
	});

	it("clears the lateness and the address of a returned loan", () => {
		const overdue = incoming("late", { status: "approved", isOverdue: true, daysOverdue: 3 });
		const loans = [{ ...overdue, borrower: { ...overdue.borrower, email: "asha@example.com" } }];

		const [returned] = updates.withReturn({ loans, loanId: "late" });

		expect(returned).toMatchObject({ status: "returned", isOverdue: false, daysOverdue: 0 });
		expect(returned.borrower.email).toBeNull();
	});

	it("takes the button and the address from a cancelled loan", () => {
		const [cancelled] = updates.withCancellation({
			loans: [borrowed("booked", { status: "approved" })],
			loanId: "booked",
		});

		expect(cancelled).toMatchObject({ status: "cancelled", canCancel: false });
		expect(cancelled.lender.email).toBeNull();
	});

	it("leaves a loan that cannot be cancelled", () => {
		const loans = [borrowed("started", { status: "approved", canCancel: false })];

		expect(statuses(updates.withCancellation({ loans, loanId: "started" }))).toEqual(["approved"]);
	});
});

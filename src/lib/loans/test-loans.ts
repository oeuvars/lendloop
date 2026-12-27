import type { Id } from "../../../convex/_generated/dataModel";
import type {
	BorrowedLoan,
	IncomingLoan,
	Loan,
	LoanActivity,
	NotificationStatus,
} from "../../../shared/types";
import { LoanDates } from "../dates";
import type { OwnLoan } from "./home/types";

/*
 * Loans for the tests of this folder, so that a test says only what matters to it.
 */

/** Noon of a day in the community. */
export function momentOn(date: string) {
	return Date.parse(`${date}T06:30:00Z`);
}

/** A writer whose today is Friday 8 January 2027. */
export function makeDates() {
	return new LoanDates().at(momentOn("2027-01-08"));
}

/** A reminder about a late loan. Only a sent one has a send time. */
export function makeReminder(date: string, status: NotificationStatus = "sent"): LoanActivity {
	return {
		notificationId: `${date}-${status}` as Id<"notifications">,
		kind: "loan.overdue",
		status,
		recipient: "borrower",
		createdAt: momentOn(date),
		sentAt: status === "sent" ? momentOn(date) : null,
	};
}

/** A request from Ada N. for the drill, unless `changes` says otherwise. `tool` is its name and id. */
export function makeIncomingLoan(
	id: string,
	changes: Omit<Partial<Loan>, "tool"> & {
		tool?: string;
		timesLent?: number;
		borrower?: Partial<IncomingLoan["borrower"]>;
	} = {},
): IncomingLoan {
	const { tool, timesLent = 0, borrower, ...loan } = changes;
	const base = makeLoan(id, { ...loan, tool });

	return {
		...base,
		tool: { ...base.tool, timesLent },
		borrower: {
			firstName: "Ada",
			lastInitial: "N",
			email: null,
			history: { returnedCount: 0, returnedLateCount: 0 },
			currentLoanIds: [],
			...borrower,
		},
	};
}

/** A request for Ada N.'s drill, unless `changes` says otherwise. */
export function makeBorrowedLoan(
	id: string,
	changes: Omit<Partial<BorrowedLoan>, "tool" | "lender"> & {
		tool?: string;
		lender?: Partial<BorrowedLoan["lender"]>;
	} = {},
): BorrowedLoan {
	const { tool, lender, canCancel = true, ...loan } = changes;

	return {
		...makeLoan(id, { ...loan, tool }),
		lender: { firstName: "Ada", lastInitial: "N", isTrustedLender: false, email: null, ...lender },
		canCancel,
	};
}

/** `makeIncomingLoan` with the side the person is on, as Home holds it. */
export function makeOwnLentLoan(...loan: Parameters<typeof makeIncomingLoan>): OwnLoan {
	return { party: "lender", loan: makeIncomingLoan(...loan) };
}

/** `makeBorrowedLoan` with the side the person is on, as Home holds it. */
export function makeOwnBorrowedLoan(...loan: Parameters<typeof makeBorrowedLoan>): OwnLoan {
	return { party: "borrower", loan: makeBorrowedLoan(...loan) };
}

function makeLoan(id: string, changes: Omit<Partial<Loan>, "tool"> & { tool?: string }): Loan {
	const { tool = "Drill", ...loan } = changes;

	return {
		loanId: id as Id<"loans">,
		tool: {
			toolId: tool as Id<"tools">,
			name: tool,
			category: "hand-tools",
			condition: "good",
			isListed: true,
			photo: null,
		},
		startDate: "2027-01-10",
		endDate: "2027-01-12",
		status: "requested",
		isOverdue: false,
		daysOverdue: 0,
		requestedAt: momentOn("2027-01-07"),
		decidedAt: null,
		returnedAt: null,
		activity: [],
		...loan,
	};
}

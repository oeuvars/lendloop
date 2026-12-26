"use client";

import { useMemo } from "react";
import { useDates } from "@/components/shell/use-dates";
import { useNow } from "@/components/shell/use-now";
import { countCalendarDays, shiftCalendarDate } from "@/components/ui/calendar-date";
import { CALENDAR } from "@/components/ui/constants";
import type { Id } from "../../../../convex/_generated/dataModel";
import type { AdminLoan, IncomingLoan, Loan, LoanActivity } from "../../../../shared/types";
import { SAMPLE_ACCOUNT } from "./constants";
import { useSampleStore } from "./sample-store";
import type { SampleLoan } from "./types";

/** The part of a loan that every person who may see it gets. */
function loanFrom(sample: SampleLoan, { now, today }: { now: number; today: string }): Loan {
	const momentOf = (daysAgo: number) => now - daysAgo * CALENDAR.DAY_MS;
	const endDate = shiftCalendarDate(today, { days: sample.endsIn });
	const isOverdue = sample.status === "approved" && endDate < today;
	const { toolId, name, category, condition } = sample.tool;
	const activity = sample.messages.map(({ kind, status = "sent", daysAgo }, position): LoanActivity => ({
		notificationId: `${sample.loanId}-${position}` as Id<"notifications">,
		kind,
		status,
		recipient: kind === "loan.requested" ? "lender" : "borrower",
		createdAt: momentOf(daysAgo),
		sentAt: status === "sent" ? momentOf(daysAgo) : null,
	}));

	return {
		loanId: sample.loanId as Id<"loans">,
		tool: { toolId: toolId as Id<"tools">, name, category, condition, isListed: true, photo: null },
		startDate: shiftCalendarDate(today, { days: sample.startsIn }),
		endDate,
		status: sample.status,
		isOverdue,
		daysOverdue: isOverdue ? countCalendarDays({ startDate: endDate, endDate: today }) - 1 : 0,
		requestedAt: momentOf(sample.askedDaysAgo),
		decidedAt: sample.decidedDaysAgo === undefined ? null : momentOf(sample.decidedDaysAgo),
		returnedAt: sample.returnedDaysAgo === undefined ? null : momentOf(sample.returnedDaysAgo),
		activity,
	};
}

/** The sample loans as `useQuery(api.loans.incoming)` would return them. Undefined while they load. */
export function useSampleLoans(): IncomingLoan[] | undefined {
	const { loans } = useSampleStore();
	const now = useNow();
	const { today } = useDates();

	return useMemo(
		() =>
			loans.map((sample): IncomingLoan => {
				const loan = loanFrom(sample, { now, today });
				const { firstName, lastInitial, email, history } = sample.borrower;
				const out = loans.filter(
					(other) => other.borrower === sample.borrower && other.status === "approved" && other.startsIn <= 0,
				);

				return {
					...loan,
					tool: { ...loan.tool, timesLent: sample.tool.timesLent },
					borrower: {
						firstName,
						lastInitial,
						email: loan.status === "approved" ? email : null,
						history,
						currentLoanIds: out.map(({ loanId }) => loanId as Id<"loans">),
					},
				};
			}),
		[loans, now, today],
	);
}

/** The same loans with both people and their addresses, as an admin gets them. */
export function useSampleAdminLoans(): AdminLoan[] | undefined {
	const { loans } = useSampleStore();
	const now = useNow();
	const { today } = useDates();

	return useMemo(
		() =>
			loans.map((sample): AdminLoan => {
				const { firstName, lastInitial, email } = sample.borrower;

				return {
					...loanFrom(sample, { now, today }),
					lender: SAMPLE_ACCOUNT.LENDER,
					borrower: { firstName, lastInitial, email },
				};
			}),
		[loans, now, today],
	);
}

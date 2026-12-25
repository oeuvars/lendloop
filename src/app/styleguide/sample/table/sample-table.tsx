"use client";

import { useDates } from "@/components/shell/use-dates";
import { useNow } from "@/components/shell/use-now";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import { LoanLine } from "@/components/ui/loan-table/loan-line";
import { LoanTable } from "@/components/ui/loan-table/loan-table";
import type { LoanMessage } from "@/components/ui/loan-table/types";
import { SkeletonRows } from "@/components/ui/skeleton";
import { StageCount } from "@/components/ui/stage-count";
import { loanBook } from "@/lib/loans";
import type { LoanActivity, NotificationStatus } from "../../../../../shared/types";
import { SAMPLE_WORDS } from "../constants";
import { useSampleAdminLoans } from "../use-sample-loans";

/** A loan's messages as its line takes them, newest first. */
function messagesOf({ activity, now }: { activity: LoanActivity[]; now: number }): LoanMessage[] {
	const lost = new Set<string>(
		activity
			.filter(({ status }) => status === "failed" || status === "dead")
			.map(({ notificationId }) => notificationId),
	);

	return loanBook.activityLines({ activity, now }).map(({ notificationId, sentence }) => ({
		id: notificationId,
		sentence,
		isFailed: lost.has(notificationId),
	}));
}

/** The first four loans as an admin's table shows them, over three counts of their messages. */
export function SampleTable() {
	const loans = useSampleAdminLoans();
	const dates = useDates();
	const now = useNow();

	if (!loans) return <SkeletonRows label={SAMPLE_WORDS.LOADING} />;

	const statuses = loans.flatMap((loan) => loan.activity.map(({ status }) => status));
	const countOf = (wanted: NotificationStatus) => statuses.filter((status) => status === wanted).length;

	return (
		<>
			<LoanTable label="Loans">
				{loans.slice(0, 4).map((loan) => {
					const { label, tone } = STATUS_DISPLAY.LOAN[loanBook.statusOf(loan)];

					return (
						<LoanLine
							key={loan.loanId}
							tool={loan.tool}
							borrower={loan.borrower}
							lender={loan.lender}
							dates={dates.short(loan)}
							status={loan.isOverdue ? loanBook.describeLateness(loan.daysOverdue) : label}
							tone={tone}
							messages={messagesOf({ activity: loan.activity, now })}
						/>
					);
				})}
			</LoanTable>
			{/* The clip hides the rule that the first count of a row would draw at its left. */}
			<ul className="mt-12 grid grid-cols-3 gap-x-6 overflow-x-clip">
				<StageCount name="Queued" count={countOf("queued")} meaning="Waiting to send" />
				<StageCount name="Sent" count={countOf("sent")} meaning="Delivered" />
				<StageCount name="Dead" count={countOf("dead")} meaning="Gave up" isTrouble />
			</ul>
		</>
	);
}

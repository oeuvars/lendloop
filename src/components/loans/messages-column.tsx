"use client";

import { useDates } from "@/components/shell/use-dates";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { Fact, FactList } from "@/components/ui/fact-list";
import { loanBook } from "@/lib/loans";
import type { LoanActivity } from "../../../shared/types";

/** What was sent about a loan and when, newest first. Nothing when nothing was. */
export function MessagesColumn({ activity }: { activity: LoanActivity[] }) {
	const dates = useDates();
	if (activity.length === 0) return null;

	return (
		<DetailColumn title="Messages">
			<FactList>
				{loanBook.activityLines({ activity, dates }).map(({ notificationId, age, outcome, isFailed }) => (
					<Fact key={notificationId} term={age} isLate={isFailed}>
						{outcome}
					</Fact>
				))}
			</FactList>
		</DetailColumn>
	);
}

"use client";

import { useDates } from "@/components/shell/use-dates";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { Fact, FactList } from "@/components/ui/fact-list";
import { ACTIVITY_WORDS } from "@/lib/loans/constants";
import type { LoanActivity } from "../../../../../shared/types";

/** What was sent about a loan and when, newest first. */
export function MessagesColumn({ activity }: { activity: LoanActivity[] }) {
	const dates = useDates();
	const newestFirst = [...activity].sort((first, second) => second.createdAt - first.createdAt);

	return (
		<DetailColumn title="Messages">
			<FactList>
				{newestFirst.map(({ notificationId, kind, status, createdAt, sentAt }) => (
					<Fact key={notificationId} term={dates.age(sentAt ?? createdAt)}>
						{`${ACTIVITY_WORDS.NOUNS[kind]} ${ACTIVITY_WORDS.OUTCOMES[status]}`}
					</Fact>
				))}
			</FactList>
		</DetailColumn>
	);
}

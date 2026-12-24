"use client";

import { useNow } from "@/components/shell/use-now";
import { loanBook } from "@/lib/loans";
import type { LoanActivity } from "../../../shared/types";

/** The messages sent about one loan, newest first. */
export function LoanActivityList({ activity }: { activity: LoanActivity[] }) {
	const now = useNow();

	return (
		<ul aria-label="Messages about this loan" className="text-small text-ink-muted">
			{loanBook.activityLines({ activity, now }).map(({ notificationId, sentence }) => (
				<li key={notificationId}>{sentence}</li>
			))}
		</ul>
	);
}

"use client";

import { useReportEmptyList } from "@/components/shell/empty-list";
import { useOpenedId } from "@/components/shell/use-opened-id";
import { EmptyQueue } from "@/components/ui/queue/empty-queue";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { paths } from "@/lib/routes";
import { LOAN_SECTIONS } from "../constants";
import { LoanQueueList } from "../loan-queue-list";
import { NoRequests } from "./no-requests";
import { useRequests } from "./use-requests";

/** Every request the person sent. */
export function RequestList() {
	const requests = useRequests();
	const openedId = useOpenedId(requests?.queue.ids);
	useReportEmptyList(requests !== undefined && requests.loans.length === 0);

	if (!requests) return <QueueSkeleton label={LOAN_SECTIONS.REQUESTS.loadingLabel} />;

	if (requests.loans.length === 0) {
		return (
			<EmptyQueue>
				<NoRequests hasHeadingAbove />
			</EmptyQueue>
		);
	}

	return <LoanQueueList queue={requests.queue} openedId={openedId} pathOf={(loanId) => paths.request(loanId)} />;
}

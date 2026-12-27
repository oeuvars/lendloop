"use client";

import { useReportEmptyList } from "@/components/shell/empty-list";
import { useOpenedId } from "@/components/shell/use-opened-id";
import { EmptyQueue } from "@/components/ui/queue/empty-queue";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { paths } from "@/lib/routes";
import { LOAN_SECTIONS } from "../constants";
import { LoanQueueList } from "../loan-queue-list";
import { NoIncomingLoans } from "./no-incoming-loans";
import { useIncomingLoans } from "./use-incoming-loans";

/** Every request for the person's tools. */
export function IncomingList() {
	const incoming = useIncomingLoans();
	const openedId = useOpenedId(incoming?.queue.ids);
	useReportEmptyList(incoming !== undefined && incoming.loans.length === 0);

	if (!incoming) return <QueueSkeleton label={LOAN_SECTIONS.INCOMING.loadingLabel} />;

	if (incoming.loans.length === 0) {
		return (
			<EmptyQueue>
				<NoIncomingLoans hasHeadingAbove />
			</EmptyQueue>
		);
	}

	return (
		<LoanQueueList queue={incoming.queue} openedId={openedId} pathOf={(loanId) => paths.incomingLoan(loanId)} />
	);
}

"use client";

import { useOpenedId } from "@/components/shell/use-opened-id";
import { EmptyQueue } from "@/components/ui/queue/empty-queue";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { paths } from "@/lib/routes";
import { LOAN_SECTIONS } from "../constants";
import { LoanQueueList } from "../loan-queue-list";
import { FirstDayOffers } from "./first-day-offers";
import { useHomeLoans } from "./use-home-loans";

/** What needs the person now, the late first. */
export function HomeList() {
	const home = useHomeLoans();
	const openedId = useOpenedId(home?.queue.ids);

	if (!home) return <QueueSkeleton label={LOAN_SECTIONS.HOME.loadingLabel} />;

	return (
		<>
			<LoanQueueList queue={home.queue} openedId={openedId} pathOf={(loanId) => paths.homeLoan(loanId)} />
			{home.queue.ids.length === 0 && (
				// A phone shows the list alone, so what a wide window offers beside it stands here. The columns
				// arrange themselves by the width of this container.
				<EmptyQueue className="@container/pane">
					<FirstDayOffers />
				</EmptyQueue>
			)}
		</>
	);
}

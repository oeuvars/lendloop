"use client";

import { useOpenedId } from "@/components/shell/use-opened-id";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import type { BorrowedLoan } from "../../../../shared/types";
import { BorrowedLoanDetail } from "../borrowed/borrowed-loan-detail";
import { MissingLoan } from "../missing-loan";
import { PaneLoanActions } from "../pane-loan-actions";
import { NoRequests } from "./no-requests";
import { useRequests } from "./use-requests";

/** The request with the id, or what stands there without one. */
function RequestSubject({ openedId, loans }: { openedId: string | null; loans: BorrowedLoan[] }) {
	const loan = loans.find((candidate) => candidate.loanId === openedId);
	// Keyed, so that a button in focus never turns into the same button of another loan when the list moves on.
	if (loan) return <BorrowedLoanDetail key={loan.loanId} loan={loan} />;

	if (openedId !== null) {
		return (
			<MissingLoan
				openedId={openedId}
				title="Request not found"
				backLabel="See all requests"
				backHref={APP_ROUTES.REQUESTS}
			/>
		);
	}

	return (
		<EmptyPane>
			<NoRequests />
		</EmptyPane>
	);
}

/** What shows beside the list of the person's requests. */
export function OpenedRequest() {
	const requests = useRequests();
	const openedId = useOpenedId(requests?.queue.ids);

	if (!requests) return <DetailSkeleton />;

	return (
		<PaneLoanActions openedId={openedId} pathOf={(loanId) => paths.request(loanId)}>
			<RequestSubject openedId={openedId} loans={requests.loans} />
		</PaneLoanActions>
	);
}

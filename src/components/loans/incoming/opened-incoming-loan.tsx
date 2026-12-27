"use client";

import { useOpenedId } from "@/components/shell/use-opened-id";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import type { IncomingLoan } from "../../../../shared/types";
import { LentLoanDetail } from "../lent/lent-loan-detail";
import { MissingLoan } from "../missing-loan";
import { PaneLoanActions } from "../pane-loan-actions";
import { NoIncomingLoans } from "./no-incoming-loans";
import { useIncomingLoans } from "./use-incoming-loans";

/** The loan with the id, or what stands there without one. */
function IncomingSubject({ openedId, loans }: { openedId: string | null; loans: IncomingLoan[] }) {
	const loan = loans.find((candidate) => candidate.loanId === openedId);
	// Keyed, so that a button in focus never turns into the same button of another loan when the list moves on.
	if (loan) return <LentLoanDetail key={loan.loanId} loan={loan} loans={loans} />;

	if (openedId !== null) {
		return (
			<MissingLoan
				openedId={openedId}
				title="Request not found"
				backLabel="See all requests"
				backHref={APP_ROUTES.INCOMING}
			/>
		);
	}

	return (
		<EmptyPane>
			<NoIncomingLoans />
		</EmptyPane>
	);
}

/** What shows beside the list of incoming requests. */
export function OpenedIncomingLoan() {
	const incoming = useIncomingLoans();
	const openedId = useOpenedId(incoming?.queue.ids);

	if (!incoming) return <DetailSkeleton />;

	return (
		<PaneLoanActions openedId={openedId} incoming={incoming.loans} pathOf={(loanId) => paths.incomingLoan(loanId)}>
			<IncomingSubject openedId={openedId} loans={incoming.loans} />
		</PaneLoanActions>
	);
}

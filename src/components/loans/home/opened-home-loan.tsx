"use client";

import { useOpenedId } from "@/components/shell/use-opened-id";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import type { BorrowedLoan, IncomingLoan } from "../../../../shared/types";
import { BorrowedLoanDetail } from "../borrowed/borrowed-loan-detail";
import { LentLoanDetail } from "../lent/lent-loan-detail";
import { LoanActions } from "../loan-actions";
import { MissingLoan } from "../missing-loan";
import { FirstDay } from "./first-day";
import { useHomeLoans } from "./use-home-loans";

/** The loan with the id, from whichever side it is on, or what stands there without one. */
function HomeSubject({
	openedId,
	incoming,
	borrowed,
}: {
	openedId: string | null;
	incoming: IncomingLoan[];
	borrowed: BorrowedLoan[];
}) {
	const lent = incoming.find((loan) => loan.loanId === openedId);
	// Keyed, so that a button in focus never turns into the same button of another loan when the list moves on.
	if (lent) return <LentLoanDetail key={lent.loanId} loan={lent} loans={incoming} />;

	const own = borrowed.find((loan) => loan.loanId === openedId);
	if (own) return <BorrowedLoanDetail key={own.loanId} loan={own} />;

	if (openedId !== null) {
		return (
			<MissingLoan
				openedId={openedId}
				title="Loan not found"
				backLabel="See all loans"
				backHref={APP_ROUTES.HOME}
			/>
		);
	}

	return <FirstDay hasClosedLoans={incoming.length > 0 || borrowed.length > 0} />;
}

/** What shows beside the list of Home. */
export function OpenedHomeLoan() {
	const home = useHomeLoans();
	const openedId = useOpenedId(home?.queue.ids);

	if (!home) return <DetailSkeleton />;

	return (
		<LoanActions openedId={openedId} incoming={home.incoming} pathOf={(loanId) => paths.homeLoan(loanId)}>
			<HomeSubject openedId={openedId} incoming={home.incoming} borrowed={home.borrowed} />
		</LoanActions>
	);
}

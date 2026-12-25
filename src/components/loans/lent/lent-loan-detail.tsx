"use client";

import { OpenedTitle } from "@/components/shell/opened-title";
import type { IncomingLoan } from "../../../../shared/types";
import { LentLoanSummary } from "./lent-loan-summary";
import { OpenRequestsDetail } from "./open-requests-detail";

/** One loan of the reader's tools, as its lender sees it. `loans` are all of them. */
export function LentLoanDetail({ loan, loans }: { loan: IncomingLoan; loans: IncomingLoan[] }) {
	return (
		<>
			<OpenedTitle id={loan.loanId}>{loan.tool.name}</OpenedTitle>
			{/* What waits for an answer shows beside every other request for the tool. */}
			{loan.status === "requested" ? (
				<OpenRequestsDetail loan={loan} loans={loans} />
			) : (
				<LentLoanSummary loan={loan} loans={loans} />
			)}
		</>
	);
}

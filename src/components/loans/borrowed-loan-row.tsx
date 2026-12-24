"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { neighborNames } from "@/lib/neighbors";
import { tools } from "@/lib/tools";
import type { BorrowedLoan } from "../../../shared/types";
import { LoanRow } from "./loan-row";
import { reportOutcome } from "./report-outcome";
import { useCancellation } from "./use-loan-mutations";

/** One request the signed-in person sent. */
export function BorrowedLoanRow({ loan }: { loan: BorrowedLoan }) {
	const rowRef = useRef<HTMLLIElement>(null);
	const cancelLoan = useCancellation();
	const isApproved = loan.status === "approved";
	const isOpen = loan.status === "requested" || isApproved;
	const lender = neighborNames.describe(loan.lender);

	function cancel() {
		// The button is about to go, and focus would fall to the page with it.
		rowRef.current?.focus();
		void reportOutcome({
			change: cancelLoan({ loanId: loan.loanId }),
			done: `${isApproved ? "Loan" : "Request"} cancelled. ${lender} gets an email.`,
			failed: `The ${isApproved ? "loan" : "request"} was not cancelled.`,
		});
	}

	return (
		<LoanRow
			ref={rowRef}
			loan={loan}
			person={loan.lender}
			email={loan.lender.email}
			isTrustedLender={loan.lender.isTrustedLender}
			href={isOpen && loan.tool.isListed ? tools.pathTo(loan.tool.toolId) : undefined}
			actions={
				loan.canCancel ? (
					<Button type="button" variant="secondary" size="small" onClick={cancel}>
						{isApproved ? "Cancel loan" : "Cancel request"}
					</Button>
				) : undefined
			}
		/>
	);
}

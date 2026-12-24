"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { neighborNames } from "@/lib/neighbors";
import type { IncomingLoan } from "../../../shared/types";
import { LoanRow } from "./loan-row";
import { reportOutcome } from "./report-outcome";
import { useLenderMutations } from "./use-loan-mutations";

/** One request for one of the signed-in person's tools. */
export function IncomingLoanRow({ loan }: { loan: IncomingLoan }) {
	const rowRef = useRef<HTMLLIElement>(null);
	const wasDialogOpen = useRef(false);
	const [isConfirmingDecline, setIsConfirmingDecline] = useState(false);
	const { approve, decline, markReturned } = useLenderMutations();
	const borrower = neighborNames.describe(loan.borrower);
	const isWaiting = loan.status === "requested";
	const isApproved = loan.status === "approved";

	useEffect(() => {
		const hasJustClosed = wasDialogOpen.current && !isConfirmingDecline;
		wasDialogOpen.current = isConfirmingDecline;
		// While the request waits, the dialog hands focus back to its own button. Otherwise that
		// button left the page with the dialog, and the row takes focus.
		if (hasJustClosed && !isWaiting) rowRef.current?.focus();
	}, [isConfirmingDecline, isWaiting]);

	function confirmApproval() {
		rowRef.current?.focus();
		void reportOutcome({
			change: approve({ loanId: loan.loanId }),
			done: `Request approved. ${borrower} gets an email.`,
			failed: "The request was not approved.",
		});
	}

	// Returns nothing, so the dialog closes at once. The row loses its buttons before the server
	// answers, and a refusal arrives as a toast.
	function confirmDecline() {
		void reportOutcome({
			change: decline({ loanId: loan.loanId }),
			done: `Request declined. ${borrower} gets an email.`,
			failed: "The request was not declined.",
		});
	}

	function confirmReturn() {
		rowRef.current?.focus();
		void reportOutcome({
			change: markReturned({ loanId: loan.loanId }),
			done: `${loan.tool.name} marked returned. ${borrower} gets an email.`,
			failed: "The tool was not marked returned.",
		});
	}

	return (
		<LoanRow
			ref={rowRef}
			loan={loan}
			person={loan.borrower}
			email={loan.borrower.email}
			actions={
				isWaiting || isApproved || isConfirmingDecline ? (
					<>
						{isWaiting && (
							<Button type="button" size="small" onClick={confirmApproval}>
								Approve
							</Button>
						)}
						{/* Stays while the dialog is open, so the dialog can close before it leaves. */}
						{(isWaiting || isConfirmingDecline) && (
							<ConfirmDialog
								isOpen={isConfirmingDecline}
								onOpenChange={setIsConfirmingDecline}
								trigger={
									<Button type="button" variant="secondary" size="small">
										Decline
									</Button>
								}
								title={`Decline the request from ${borrower}?`}
								description={`The request is for your ${loan.tool.name}. ${borrower} gets an email saying no, and you cannot undo it.`}
								confirmLabel="Decline request"
								cancelLabel="Keep request"
								confirmVariant="destructive-solid"
								onConfirm={confirmDecline}
								className="wrap-anywhere"
							/>
						)}
						{isApproved && (
							<Button type="button" variant="secondary" size="small" onClick={confirmReturn}>
								Mark returned
							</Button>
						)}
					</>
				) : undefined
			}
		/>
	);
}

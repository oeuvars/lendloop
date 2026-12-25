"use client";

import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import type { BorrowedLoan } from "../../../../shared/types";
import { useLoanActions } from "../loan-actions";

/** What a borrower can do about a loan: write to the lender, or call it off. Nothing when neither applies. */
export function BorrowedLoanButtons({ loan, className }: { loan: BorrowedLoan; className?: string }) {
	const { cancel } = useLoanActions();
	const { firstName, email } = loan.lender;
	if (!email && !loan.canCancel) return null;

	return (
		<ButtonRow className={className}>
			{email && (
				<Button asChild variant="secondary">
					<a href={`mailto:${email}`}>Email {firstName}</a>
				</Button>
			)}
			{loan.canCancel && (
				<Button type="button" variant="secondary" onClick={() => cancel(loan)}>
					{loan.status === "approved" ? "Cancel loan" : "Cancel request"}
				</Button>
			)}
		</ButtonRow>
	);
}

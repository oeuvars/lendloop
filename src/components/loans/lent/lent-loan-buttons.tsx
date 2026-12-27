"use client";

import { useDates } from "@/components/shell/use-dates";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { SpecularButton } from "@/components/ui/specular-button";
import { loanBook } from "@/lib/loans";
import type { IncomingLoan } from "../../../../shared/types";
import { useLoanActions } from "../loan-actions";

/** What a lender can do about an approved loan. Nothing for any other. */
export function LentLoanButtons({ loan, className }: { loan: IncomingLoan; className?: string }) {
	const { today } = useDates();
	const { markReturned } = useLoanActions();
	if (loan.status !== "approved") return null;

	const { firstName, email } = loan.borrower;
	// Before the first day, writing to the borrower is as likely as taking the tool back.
	const isBooked = loanBook.phaseOf(loan, { today }) === "booked";
	const emailButton = email && (
		<Button asChild variant="secondary">
			<a href={`mailto:${email}`}>Email {firstName}</a>
		</Button>
	);

	return (
		<ButtonRow className={className}>
			{isBooked && emailButton}
			{isBooked ? (
				<Button type="button" variant="secondary" onClick={() => markReturned(loan)}>
					Mark returned
				</Button>
			) : (
				<SpecularButton type="button" onClick={() => markReturned(loan)}>
					Mark returned
				</SpecularButton>
			)}
			{!isBooked && emailButton}
		</ButtonRow>
	);
}

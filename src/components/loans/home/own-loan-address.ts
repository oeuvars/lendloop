import type { OwnLoan } from "@/lib/loans/home/types";
import { paths } from "@/lib/routes";

/** The page of a loan in the section of the side the person is on. */
export function ownLoanAddress({ party, loan }: OwnLoan) {
	return party === "lender" ? paths.incomingLoan(loan.loanId) : paths.request(loan.loanId);
}

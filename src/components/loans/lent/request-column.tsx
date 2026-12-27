"use client";

import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { Fact } from "@/components/ui/fact-list";
import { SpecularButton } from "@/components/ui/specular-button";
import type { PendingRequest } from "@/lib/loans/types";
import { neighborNames } from "@/lib/neighbors";
import { useLoanActions } from "../loan-actions";
import { LoanFacts } from "../loan-facts";

/** One request that waits: who asks, and the two answers. */
export function RequestColumn({ request }: { request: PendingRequest }) {
	const { approve, askToDecline } = useLoanActions();
	const { loan, shortName, pastLoans } = request;

	return (
		<DetailColumn title={neighborNames.describe(loan.borrower)} className="flex flex-col">
			<LoanFacts loan={loan} email={loan.borrower.email}>
				<Fact term="Past loans">{pastLoans}</Fact>
			</LoanFacts>
			{/* At the foot of the column, so two rows stand on one line when the facts of one wrap. */}
			<ButtonRow className="mt-auto pt-4">
				<SpecularButton type="button" onClick={() => approve(loan)}>
					Approve {shortName}
				</SpecularButton>
				<Button
					type="button"
					variant="secondary"
					// Several of these can stand on one screen, so each says whose request it declines.
					aria-label={`Decline ${shortName}`}
					aria-haspopup="dialog"
					onClick={(event) => askToDecline(loan, event.currentTarget)}
				>
					Decline
				</Button>
			</ButtonRow>
		</DetailColumn>
	);
}

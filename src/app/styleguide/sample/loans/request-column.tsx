"use client";

import type { MouseEvent } from "react";
import { useDates } from "@/components/shell/use-dates";
import { useShowInstead } from "@/components/shell/use-opened-id";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { Fact, FactList } from "@/components/ui/fact-list";
import { toast } from "@/components/ui/toast";
import { neighborNames } from "@/lib/neighbors";
import type { IncomingLoan } from "../../../../../shared/types";
import { SAMPLE_ROUTES } from "../constants";
import { useSampleStore } from "../sample-store";
import { describeHistory } from "./loan-sentences";

/** One request that waits: who asks, and the two answers. */
export function RequestColumn({ loan }: { loan: IncomingLoan }) {
	const dates = useDates();
	const { approve } = useSampleStore();
	const showInstead = useShowInstead();
	const name = neighborNames.describe(loan.borrower);

	function approveRequest({ currentTarget }: MouseEvent<HTMLElement>) {
		// The button goes with the request, so the pane around it takes the focus.
		currentTarget.closest<HTMLElement>('[data-slot="raised-pane"]')?.focus({ preventScroll: true });
		approve({ loanId: loan.loanId });
		// The pane also holds requests beside the opened one, and what was approved is what shows next.
		showInstead(loan.loanId, { path: `${SAMPLE_ROUTES.LOANS}/${loan.loanId}` });
		toast.message(`Request approved. ${name} gets an email.`);
	}

	return (
		<DetailColumn title={name}>
			<FactList>
				<Fact term="Dates">{dates.long(loan)}</Fact>
				<Fact term="Length">{dates.length(loan)}</Fact>
				<Fact term="Asked">{dates.moment(loan.requestedAt)}</Fact>
				<Fact term="Past loans">{describeHistory(loan.borrower.history)}</Fact>
			</FactList>
			<ButtonRow>
				<Button type="button" onClick={approveRequest}>
					Approve {loan.borrower.firstName}
				</Button>
				<ConfirmDialog
					trigger={
						<Button type="button" variant="secondary">
							Decline
						</Button>
					}
					title={`Decline the request from ${name}?`}
					description={`The request is for your ${loan.tool.name}. ${name} gets an email saying no, and you cannot undo it.`}
					confirmLabel="Decline request"
					cancelLabel="Keep request"
					confirmVariant="destructive-solid"
					onConfirm={() => toast.message(`Request declined. ${name} gets an email.`)}
				/>
			</ButtonRow>
		</DetailColumn>
	);
}

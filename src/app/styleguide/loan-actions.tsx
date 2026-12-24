"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { DeclineRequestDialog } from "./confirm-actions";
import type { LoanSide, SampleLoan, SpecimenTheme } from "./types";

/** What the caller can do with a loan. Render it only for a loan that has an action. */
export function LoanActions({
	loan,
	side,
	toasterId,
}: {
	loan: Pick<SampleLoan, "tool" | "person" | "status">;
	side: LoanSide;
	toasterId: SpecimenTheme;
}) {
	if (side === "mine") {
		return (
			<Button
				type="button"
				variant="secondary"
				size="small"
				onClick={() => toast.message("Request cancelled.", { toasterId })}
			>
				Cancel request
			</Button>
		);
	}

	if (loan.status !== "requested") {
		return (
			<Button
				type="button"
				variant="secondary"
				size="small"
				onClick={() => toast.message(`${loan.tool} marked returned.`, { toasterId })}
			>
				Mark returned
			</Button>
		);
	}

	return (
		<>
			<Button
				type="button"
				size="small"
				onClick={() => toast.message(`Request approved. ${loan.person} gets an email.`, { toasterId })}
			>
				Approve
			</Button>
			<DeclineRequestDialog tool={loan.tool} borrower={loan.person} toasterId={toasterId} />
		</>
	);
}

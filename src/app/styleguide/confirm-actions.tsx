"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/components/ui/toast";
import { pause } from "./pause";
import type { SpecimenTheme } from "./types";

export function RemoveListingDialog({ tool, toasterId }: { tool: string; toasterId: SpecimenTheme }) {
	return (
		<ConfirmDialog
			trigger={
				<Button type="button" variant="destructive" size="small">
					Remove listing
				</Button>
			}
			title={`Remove your ${tool.toLowerCase()}?`}
			description="Neighbors stop seeing it, and open requests for it are declined."
			confirmLabel="Remove listing"
			cancelLabel="Keep listing"
			confirmVariant="destructive-solid"
			onConfirm={async () => {
				await pause();
				toast.message(`${tool} removed.`, { toasterId });
			}}
		/>
	);
}

/** `shouldFail` shows what happens when the request was withdrawn before the lender answered. */
export function DeclineRequestDialog({
	tool,
	borrower,
	shouldFail = false,
	toasterId,
}: {
	tool: string;
	borrower: string;
	shouldFail?: boolean;
	toasterId: SpecimenTheme;
}) {
	return (
		<ConfirmDialog
			trigger={
				<Button type="button" variant="secondary" size="small">
					Decline
				</Button>
			}
			title={`Decline ${borrower}’s request for your ${tool.toLowerCase()}?`}
			description="They get an email saying no, and you cannot undo it."
			confirmLabel="Decline request"
			cancelLabel="Keep request"
			confirmVariant="destructive-solid"
			onConfirm={async () => {
				await pause();
				if (shouldFail) throw new Error("INVALID_TRANSITION");
				toast.message("Request declined.", { toasterId });
			}}
			describeError={() => "This request was already cancelled. Close this to see where it stands."}
		/>
	);
}

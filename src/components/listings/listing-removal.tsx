"use client";

import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { useDates } from "@/components/shell/use-dates";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailNote } from "@/components/ui/detail/detail-note";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { toast } from "@/components/ui/toast";
import { errorMessages } from "@/lib/errors";
import { tools } from "@/lib/tools";
import { REMOVAL_DISPLAY } from "@/lib/tools/constants";
import { api } from "../../../convex/_generated/api";
import type { Listing } from "../../../shared/types";
import { LISTING_REMOVAL } from "./constants";
import { useListingDrafts } from "./listing-drafts-provider";

/**
 * The foot of an opened listing: the offer to remove it, why it has to stay, or that it was removed.
 * `blocker` is why it has to stay, and null when it can go.
 */
export function ListingRemoval({ listing, blocker }: { listing: Listing; blocker: string | null }) {
	const remove = useMutation(api.tools.remove);
	const drafts = useListingDrafts();
	const dates = useDates();
	const [isConfirming, setIsConfirming] = useState(false);
	const hasAskedRef = useRef(false);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const blockerRef = useRef<HTMLParagraphElement>(null);
	const removedRef = useRef<HTMLElement>(null);
	const { toolId, isListed, removedBy, removedAt } = listing;

	// The dialog holds the focus until it has closed, so the focus moves after that render.
	useEffect(() => {
		if (isConfirming || !hasAskedRef.current) return;

		hasAskedRef.current = false;
		(removedRef.current ?? buttonRef.current ?? blockerRef.current)?.focus();
	}, [isConfirming]);

	function ask() {
		hasAskedRef.current = true;
		setIsConfirming(true);
	}

	async function confirm() {
		await remove({ toolId });
		drafts.drop(toolId);
		toast.message("Listing removed.");
	}

	return (
		<>
			{!isListed ? (
				<DetailSection
					key="removed"
					ref={removedRef}
					tabIndex={-1}
					title={removedBy ? REMOVAL_DISPLAY.TITLES[removedBy] : REMOVAL_DISPLAY.UNKNOWN_TITLE}
					note={removedAt === null ? undefined : dates.moment(removedAt)}
				>
					<p>{REMOVAL_DISPLAY.OUTCOME}</p>
				</DetailSection>
			) : blocker === null ? (
				<DetailSection
					key="offer"
					title={REMOVAL_DISPLAY.OFFER_TITLE}
					className="border-t pt-6 pane-wide:mt-8 pane-wide:max-w-85"
				>
					{/* Closer to its title than the contents of a section usually are. */}
					<p className="-mt-2 pane-wide:-mt-4">{LISTING_REMOVAL.CONSEQUENCE}</p>
					<ButtonRow>
						<Button ref={buttonRef} type="button" variant="destructive" onClick={ask}>
							{REMOVAL_DISPLAY.ACTION}
						</Button>
					</ButtonRow>
				</DetailSection>
			) : (
				<DetailNote ref={blockerRef} tabIndex={-1} className="mt-8 max-w-85 border-t pt-4">
					{blocker}
				</DetailNote>
			)}
			{/* Outside what is above, which changes while the dialog is still open. */}
			<ConfirmDialog
				isOpen={isConfirming}
				onOpenChange={setIsConfirming}
				title={tools.removalQuestionFor(listing)}
				description={LISTING_REMOVAL.CONSEQUENCE}
				confirmLabel={REMOVAL_DISPLAY.ACTION}
				cancelLabel={REMOVAL_DISPLAY.KEEP}
				confirmVariant="destructive-solid"
				onConfirm={confirm}
				describeError={(error) => errorMessages.describe(error)}
				className="wrap-anywhere"
			/>
		</>
	);
}

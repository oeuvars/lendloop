"use client";

import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { useDates } from "@/components/shell/use-dates";
import { ERROR_TEXT } from "@/components/ui/constants";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailNote } from "@/components/ui/detail/detail-note";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { HoldButton } from "@/components/ui/hold-button";
import { toast } from "@/components/ui/toast";
import { errorMessages } from "@/lib/errors";
import { REMOVAL_DISPLAY } from "@/lib/tools/constants";
import { api } from "../../../convex/_generated/api";
import type { Listing } from "../../../shared/types";
import { LISTING_REMOVAL } from "./constants";
import { useListingDrafts } from "./listing-drafts-provider";

/**
 * The foot of an opened listing: hold-to-remove when eligible, why it has to stay, or that it was
 * removed. `blocker` is why it has to stay, and null when it can go.
 */
export function ListingRemoval({ listing, blocker }: { listing: Listing; blocker: string | null }) {
	const remove = useMutation(api.tools.remove);
	const drafts = useListingDrafts();
	const dates = useDates();
	const [isRemoving, setIsRemoving] = useState(false);
	const [failure, setFailure] = useState<string | null>(null);
	const hasRemovedRef = useRef(false);
	const removedRef = useRef<HTMLElement>(null);
	const { toolId, isListed, removedBy, removedAt } = listing;

	useEffect(() => {
		if (isListed || !hasRemovedRef.current) return;
		hasRemovedRef.current = false;
		removedRef.current?.focus();
	}, [isListed]);

	async function confirm() {
		setIsRemoving(true);
		setFailure(null);
		hasRemovedRef.current = true;
		try {
			await remove({ toolId });
			drafts.drop(toolId);
			toast.message("Listing removed.");
		} catch (error) {
			hasRemovedRef.current = false;
			setFailure(errorMessages.describe(error));
		} finally {
			setIsRemoving(false);
		}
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
					{failure && (
						<p role="alert" className="mt-3 text-small text-signal">
							{ERROR_TEXT.PREFIX} {failure}
						</p>
					)}
					<ButtonRow>
						<HoldButton
							disabled={isRemoving}
							doneLabel="Removed"
							onHold={() => void confirm()}
							onTap={() => toast.message("Press and hold to remove.")}
						>
							Hold to remove
						</HoldButton>
					</ButtonRow>
				</DetailSection>
			) : (
				<DetailNote tabIndex={-1} className="mt-8 max-w-85 border-t pt-4">
					{blocker}
				</DetailNote>
			)}
		</>
	);
}

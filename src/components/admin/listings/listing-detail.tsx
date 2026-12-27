"use client";

import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { OpenedTitle } from "@/components/shell/opened-title";
import { useDates } from "@/components/shell/use-dates";
import { ERROR_TEXT } from "@/components/ui/constants";
import { DayStrip } from "@/components/ui/day-strip/day-strip";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { DetailColumns } from "@/components/ui/detail/detail-columns";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { Fact, FactList } from "@/components/ui/fact-list";
import { HoldButton } from "@/components/ui/hold-button";
import { TextLink } from "@/components/ui/text-link";
import { toast } from "@/components/ui/toast";
import { errorMessages } from "@/lib/errors";
import { listingReport } from "@/lib/listing-report";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import type { AdminListing } from "../../../../shared/types";

/** One listing as an admin reads it, with the way to remove it. */
export function ListingDetail({
	listing,
	isRemovedHere,
	onRemoved,
}: {
	listing: AdminListing;
	/** Whether this listing was removed from this pane, so that the focus is owed somewhere. */
	isRemovedHere: boolean;
	onRemoved: (toolId: Id<"tools">) => void;
}) {
	const dates = useDates();
	const removeListing = useMutation(api.admin.removeListing);
	const situationRef = useRef<HTMLElement>(null);
	const [isRemoving, setIsRemoving] = useState(false);
	const [failure, setFailure] = useState<string | null>(null);
	// A page shown again runs its effects again, and must not take the focus a second time.
	const hasTakenFocusRef = useRef(false);
	const { lender, isListed, openLoans } = listing;
	const { title, note, strip } = listingReport.situation(listing, { dates });
	const removal = listingReport.removal(listing);

	// The button and the dialog leave with the removal, and drop the focus. It goes to what now says the
	// listing is removed. An effect runs after the dialog has let go of the focus.
	useEffect(() => {
		if (!isRemovedHere || isListed || hasTakenFocusRef.current) return;
		hasTakenFocusRef.current = true;
		situationRef.current?.focus();
	}, [isRemovedHere, isListed]);

	return (
		<>
			<OpenedTitle id={listing.toolId}>{listing.name}</OpenedTitle>
			<ToolHeader
				tool={listing}
				specifications={listingReport.specifications(listing)}
				description={listing.description}
			/>
			<DetailSection ref={situationRef} tabIndex={-1} title={title} note={note}>
				{strip && (
					<DayStrip
						{...strip}
						today={dates.today}
						bars={openLoans.flatMap((loan) =>
							loanBook.stripBars(loan, {
								today: dates.today,
								label: neighborNames.describe(loan.borrower),
							}),
						)}
					/>
				)}
			</DetailSection>
			<DetailColumns>
				<DetailColumn title={neighborNames.describe(lender)}>
					<FactList>
						<Fact term="Email">
							<TextLink href={`mailto:${lender.email}`}>{lender.email}</TextLink>
						</Fact>
						<Fact term="Lists">{listingReport.toolCount(lender.listingCount)}</Fact>
					</FactList>
				</DetailColumn>
				{isListed && (
					<DetailColumn title={removal.title}>
						<p>{removal.explanation}</p>
						{failure && (
							<p role="alert" className="mt-3 text-small text-signal">
								{ERROR_TEXT.PREFIX} {failure}
							</p>
						)}
						<ButtonRow>
							<HoldButton
								disabled={isRemoving}
								doneLabel="Removed"
								onTap={() => toast.message("Press and hold to remove.")}
								onHold={async () => {
									setIsRemoving(true);
									setFailure(null);
									try {
										await removeListing({ toolId: listing.toolId });
										onRemoved(listing.toolId);
										toast.message(removal.confirmation);
									} catch (error) {
										setFailure(errorMessages.describe(error));
									} finally {
										setIsRemoving(false);
									}
								}}
							>
								Hold to remove
							</HoldButton>
						</ButtonRow>
					</DetailColumn>
				)}
			</DetailColumns>
		</>
	);
}

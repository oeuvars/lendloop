"use client";

import { useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { useOpenedId } from "@/components/shell/use-opened-id";
import { usePaneFocus } from "@/components/shell/use-pane-focus";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { paths } from "@/lib/routes";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { ListingDetail } from "./listing-detail";
import { MissingListingBoundary } from "./missing-listing-boundary";
import { NothingListedPane } from "./nothing-listed";
import { useListings } from "./use-listings";

/** Reads one listing and shows it. The query throws while this renders when the id names nothing. */
function QueriedListing({
	toolId,
	removedId,
	onRemoved,
}: {
	toolId: string;
	/** The listing removed from this pane, if one was. */
	removedId: Id<"tools"> | null;
	onRemoved: (toolId: Id<"tools">) => void;
}) {
	const listing = useQuery(api.admin.listing, { toolId });

	if (!listing) return <DetailSkeleton />;

	return (
		<ListingDetail listing={listing} isRemovedHere={removedId === listing.toolId} onRemoved={onRemoved} />
	);
}

/** What shows beside the list, the same component for the section's address and for a listing's. */
export function OpenedListing() {
	const { ids, isNothingListed } = useListings();
	const openedId = useOpenedId(ids);
	const [removedId, setRemovedId] = useState<Id<"tools"> | null>(null);
	const followedIdRef = useRef<Id<"tools"> | null>(null);
	const { focusListLink, focusOpenedPane } = usePaneFocus();

	// While the address names nothing, a removed listing leaves the list and the pane goes on to the first
	// one, so the button that had the focus is gone with its whole pane. The focus follows to the row that
	// shows next, and to the pane once no listing is left.
	useEffect(() => {
		if (removedId === null || removedId === openedId || followedIdRef.current === removedId) return;
		followedIdRef.current = removedId;

		const nextId = ids?.find((id) => id === openedId);
		if (nextId) focusListLink({ to: paths.adminListing(nextId) });
		else focusOpenedPane();
	}, [removedId, openedId, ids, focusListLink, focusOpenedPane]);

	if (openedId === null) {
		return isNothingListed ? <NothingListedPane /> : <DetailSkeleton />;
	}

	// Keyed, because the listing that shows while the address names none can change, and an open dialog
	// must not carry over to the next one.
	return (
		<MissingListingBoundary key={openedId} openedId={openedId}>
			<QueriedListing toolId={openedId} removedId={removedId} onRemoved={setRemovedId} />
		</MissingListingBoundary>
	);
}

"use client";

import { useOpenedId } from "@/components/shell/use-opened-id";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { tools } from "@/lib/tools";
import { ListingDetail } from "./listing-detail";
import { ListingNotFound } from "./listing-not-found";
import { NothingListed } from "./nothing-listed";
import { useListings } from "./use-listings";

/** What shows beside the list, the same component for the section's address and for a listing's. */
export function OpenedListing() {
	const data = useListings();
	const openedId = useOpenedId(data && tools.queueOf(data.listings).ids);

	if (!data) return <DetailSkeleton shape="form" />;

	if (openedId === null) {
		return (
			<EmptyPane>
				<NothingListed />
			</EmptyPane>
		);
	}

	const listing = data.listings.find((candidate) => candidate.toolId === openedId);
	if (!listing) return <ListingNotFound openedId={openedId} />;

	// Keyed, so that errors and an open dialog do not carry over to another listing.
	return (
		<ListingDetail
			key={listing.toolId}
			listing={listing}
			loans={data.loans}
			canAddPicture={data.canAddPicture}
		/>
	);
}

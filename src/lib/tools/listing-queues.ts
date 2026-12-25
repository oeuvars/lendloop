import type { Listing } from "../../../shared/types";
import { LISTING_GROUPS } from "./constants";
import type { ListingQueue } from "./types";

/** Puts a person's listings in the order they are listed. */
export class ListingQueues {
	/** The listed ones, then the removed ones, each in the order they arrived. */
	of(listings: Listing[]): ListingQueue {
		const groups = [
			{ title: LISTING_GROUPS.LISTED, listings: listings.filter((listing) => listing.isListed) },
			{ title: LISTING_GROUPS.REMOVED, listings: listings.filter((listing) => !listing.isListed) },
		].filter((group) => group.listings.length > 0);

		return { groups, ids: groups.flatMap((group) => group.listings.map((listing) => listing.toolId)) };
	}
}

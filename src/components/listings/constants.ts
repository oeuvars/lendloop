/**
 * The section that shows the person's own listings.
 */
export const LISTING_SECTION = {
	/** Heads the list, and names it in the back link of a phone. */
	title: "My listings",
	/** Said while the list loads. */
	loadingLabel: "Loading your listings",
	/** Said by the opened pane while the listing is on its way. */
	openedLoadingLabel: "Loading the listing",
} as const;

/**
 * What the opened pane says when the address names none of the person's listings.
 */
export const LISTING_NOT_FOUND = {
	/** Follows a title that says the listing was not found. */
	REASON: "It may belong to someone else, or the link may be wrong.",
} as const;

/**
 * What is typed into listings and not yet saved.
 */
export const LISTING_DRAFTS = {
	/**
	 * Names the draft of a listing that does not exist yet. It is also the segment of the address of its
	 * form, so it is the opened id there.
	 */
	NEW_KEY: "new",
} as const;

/**
 * The offer to remove a listing.
 */
export const LISTING_REMOVAL = {
	/** What removing does to neighbors, in the offer and in its confirmation. */
	CONSEQUENCE: "Neighbors will no longer see it, and open requests for it will be declined.",
} as const;

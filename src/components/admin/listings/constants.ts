/**
 * The section that shows every listing to an admin.
 */
export const LISTING_SECTION = {
	/** Heads the list, and names it in the back link of a phone. */
	title: "Listings",
	/** Said while the list loads. */
	loadingLabel: "Loading listings",
	/** Said by the opened pane while the listing is on its way. */
	openedLoadingLabel: "Loading the listing",
} as const;

/**
 * Words of the listings screen that stand in more than one place.
 */
export const LISTING_SCREEN = {
	/** Heads what shows while no tool is listed. */
	NOTHING_TITLE: "No listed tools",

	/** Heads the pane, and names the tab, when the address names no listing. */
	MISSING_TITLE: "Listing not found",
} as const;

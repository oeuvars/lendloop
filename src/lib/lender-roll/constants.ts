import { NEIGHBOR_WORDS } from "@/lib/neighbors/constants";

/**
 * The fixed words of the list of lenders and of an opened lender.
 */
export const LENDER_WORDS = {
	/** Said to a screen reader while the tools of an opened lender load. */
	LOADING_TOOLS: "Loading listed tools",

	/** Heads the people with at least one listed tool. */
	LISTING_GROUP: "Neighbors who list a tool",

	/** Heads the people whose listings are all removed, and is the line of each of their rows. */
	NO_LISTED_TOOLS: "No listed tools",

	/** Stands at the right of a Trusted Lender's row. */
	TRUSTED: "Trusted",

	/** The name of the badge an admin gives and takes away. */
	BADGE: NEIGHBOR_WORDS.TRUSTED_LENDER,

	/** Heads what shows while nobody has listed a tool. */
	NOTHING_TITLE: "No lenders yet",

	/** Heads the pane, and names the tab, when the address names no lender. */
	MISSING_TITLE: "Lender not found",

	/** How the first lender comes to be listed. */
	NOTHING_SENTENCE: "A neighbor appears here once they list a tool.",
} as const;

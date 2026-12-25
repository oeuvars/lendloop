/**
 * The fixed words about one listing as an admin reads it.
 */
export const LISTING_WORDS = {
	/** Heads a listing that was removed. */
	REMOVED: "This listing is removed.",

	/** Heads a listing with no open loan. */
	QUIET: "No requests or loans right now.",

	/** What a removal leaves as it is. */
	LOAN_STAYS_OPEN: "An approved loan stays open until the tool is returned.",

	/** The warning of the dialog while nobody has asked for the tool. */
	UNASKED_WARNING: "Neighbors no longer see it, and you cannot undo it.",

	/** The count of a lender with no listed tool. */
	NO_TOOLS: "No tools",
} as const;

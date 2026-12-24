/**
 * The views of the admin page, in the order of their tabs.
 */
export const ADMIN_TABS = {
	/** Every loan. The tab that opens first. */
	LOANS: { value: "loans", label: "Loans" },

	/** Every listed tool. */
	LISTINGS: { value: "listings", label: "Listings" },

	/** People who own a listing. */
	LENDERS: { value: "lenders", label: "Lenders" },

	/** Health of the notification workflows. */
	AUTOMATION: { value: "automation", label: "Automation" },
} as const;

/**
 * How many rows each paged view asks for at a time.
 */
export const ADMIN_PAGE_SIZES = {
	/** Loans in one page. */
	LOANS: 25,

	/** Listings in one page. */
	LISTINGS: 25,
} as const;

/**
 * Pages that need a signed-in user. The proxy protects each one and everything below it.
 */
export const APP_ROUTES = {
	/** What needs the person now. Where sign-in lands. */
	HOME: "/home",

	/** Every listed tool. */
	TOOLS: "/tools",

	/** The person's own listings. */
	LISTINGS: "/listings",

	/** The form for a new listing. */
	LISTING_NEW: "/listings/new",

	/** Requests the person sent as a borrower. */
	REQUESTS: "/requests",

	/** Requests the person received as a lender. */
	INCOMING: "/incoming",

	/** Loans, listings, lenders, and automation health, for admins. */
	ADMIN: "/admin",

	/** Every loan, for admins. */
	ADMIN_LOANS: "/admin/loans",

	/** Every listed tool, for admins. */
	ADMIN_LISTINGS: "/admin/listings",

	/** People who own a listing, for admins. */
	ADMIN_LENDERS: "/admin/lenders",

	/** Health of the notification workflows, for admins. */
	ADMIN_AUTOMATION: "/admin/automation",
} as const;

/**
 * Query parameters the pages read.
 */
export const ROUTE_QUERY = {
	/** The category the tools are narrowed to, or the one a new listing starts in. */
	CATEGORY: "category",

	/** The first day chosen for a borrow request, `YYYY-MM-DD`. */
	START_DATE: "startDate",

	/** The last day chosen for a borrow request, `YYYY-MM-DD`. */
	END_DATE: "endDate",
} as const;

/**
 * Pages anyone can open.
 */
export const PUBLIC_ROUTES = {
	/** The homepage. Where sign-out lands. */
	HOME: "/",

	/** Sign-in and sign-up. */
	SIGN_IN: "/sign-in",
} as const;

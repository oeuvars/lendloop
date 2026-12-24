/**
 * Pages that need a signed-in user. The proxy protects each one and everything below it.
 */
export const APP_ROUTES = {
	/** Every listed tool. Where sign-in lands. */
	TOOLS: "/tools",

	/** The person's own listings. */
	LISTINGS: "/listings",

	/** Requests the person sent as a borrower. */
	REQUESTS: "/requests",

	/** Requests the person received as a lender. */
	INCOMING: "/incoming",

	/** Loans, listings, lenders, and automation health, for admins. */
	ADMIN: "/admin",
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

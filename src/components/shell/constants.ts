import type { ThemeName } from "@/components/ui/types";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { NEIGHBOR_WORDS } from "@/lib/neighbors/constants";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import { TOOL_BROWSE } from "@/lib/tools/constants";
import { TOOL } from "../../../shared/constants";

/**
 * How long the gate waits before it reports a failure.
 */
export const ACCOUNT_GATE = {
	/**
	 * Time Convex gets to accept a sign-in (in milliseconds). Right after a sign-in without a page
	 * load, Convex still reports signed out until the server has confirmed the token.
	 */
	CONFIRMATION_GRACE_MS: 8000,
} as const;

/**
 * The signed-in navigation.
 */
export const APP_NAVIGATION = {
	/** Link that jumps past the sidebar, or past the bar of a phone. */
	SKIP_LABEL: "Skip to content",

	/** What needs the person now. */
	HOME: { href: APP_ROUTES.HOME, label: "Home" },

	/** Every listed tool. */
	TOOLS: { href: APP_ROUTES.TOOLS, label: "Tools" },

	/** The person's own listings. */
	LISTINGS: { href: APP_ROUTES.LISTINGS, label: "My listings" },

	/** Requests sent. */
	REQUESTS: { href: APP_ROUTES.REQUESTS, label: "My requests" },

	/** Requests received. */
	INCOMING: { href: APP_ROUTES.INCOMING, label: "Incoming" },

	/** Shown to admins only. Leads to the loans. */
	ADMIN: { href: APP_ROUTES.ADMIN_LOANS, label: "Admin" },
} as const;

/**
 * Words a screen reader hears after the count of requests that wait for an answer.
 */
export const PENDING_BADGE = {
	/** Follows a count of one. */
	ONE: "pending request",

	/** Follows any other count. */
	MANY: "pending requests",
} as const;

/**
 * The menu action that switches to each theme, with its icon on the 16px glyph grid.
 */
export const THEME_ACTIONS = {
	/** A sun. */
	light: {
		label: "Use light theme",
		path: "M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3 3l1 1M12 12l1 1M13 3l-1 1M4 12l-1 1",
	},

	/** A crescent moon. */
	dark: { label: "Use dark theme", path: "M13.5 9.5A6 6 0 0 1 6.5 2.5a6 6 0 1 0 7 7Z" },

	/** A screen on a stand. */
	system: { label: "Follow device theme", path: "M2 3h12v8H2ZM5.5 14h5M8 11v3" },
} as const satisfies Record<ThemeName, { label: string; path: string }>;

/**
 * The links of the signed-in frame, with the places under them.
 */
export const DESK_NAVIGATION = {
	/** What everyone signed in can open, in order. */
	LINKS: [
		APP_NAVIGATION.HOME,
		{
			...APP_NAVIGATION.TOOLS,
			everythingLabel: TOOL_BROWSE.ALL_LABEL,
			places: TOOL.CATEGORIES.map((category) => ({
				href: paths.tools({ category }),
				label: CATEGORY_DISPLAY.NAMES[category],
			})),
		},
		APP_NAVIGATION.LISTINGS,
		APP_NAVIGATION.REQUESTS,
		APP_NAVIGATION.INCOMING,
	],

	/** Comes after the others, for admins only. Leads to its first place, and is current on any of them. */
	ADMIN: {
		...APP_NAVIGATION.ADMIN,
		places: [
			{ href: APP_ROUTES.ADMIN_LOANS, label: "Loans" },
			{ href: APP_ROUTES.ADMIN_LISTINGS, label: "Listings" },
			{ href: APP_ROUTES.ADMIN_LENDERS, label: "Lenders" },
			{ href: APP_ROUTES.ADMIN_AUTOMATION, label: "Automation" },
		],
	},
} as const;

/**
 * How the signed-in frame arranges itself.
 */
export const DESK_LAYOUT = {
	/** From here the sidebar, the list and the opened thing stand side by side. Matches `lg`. */
	WIDE_QUERY: "(min-width: 64rem)",
} as const;

/**
 * Said while the account opens, where a pane has nothing more exact to say.
 */
export const ACCOUNT_PENDING = {
	/** Read by screen readers over the placeholder rows. */
	LABEL: "Loading your account",
} as const;

/**
 * Titles of the notice that stands where a pane or a page failed.
 */
export const PANE_FAILURE = {
	/** The opened thing, a page that has one pane, or the whole page when nothing else can be shown. */
	PAGE_TITLE: "This page could not load",

	/** The list beside the opened thing. */
	LIST_TITLE: "This list could not load",
} as const;

/**
 * What the opened pane says when the address names nothing the person can open.
 */
export const OPENED_NOT_FOUND = {
	/** Follows a title that says what was not found. */
	REASON: "It may belong to someone else, or the link may be wrong.",
} as const;

/**
 * The account actions that are not themes, with their icons on the 16px glyph grid.
 */
export const ACCOUNT_ACTIONS = {
	/** Opens the account dialog. A person's head and shoulders. */
	MANAGE: {
		label: "Manage account",
		path: "M8 2.5a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5ZM2.75 13.75c.4-2.4 2.5-3.75 5.25-3.75s4.85 1.35 5.25 3.75",
	},

	/** Ends the session. An arrow leaving a box. */
	SIGN_OUT: { label: "Sign out", path: "M6 2.75H2.75v10.5H6M6.5 8h7M10.5 4.75 13.75 8l-3.25 3.25" },
} as const;

/**
 * The line under a person's name in their own account.
 */
export const ACCOUNT_ROLES = {
	/** An admin, whether or not they are also a Trusted Lender. */
	ADMIN: "Admin",

	/** A lender whom an admin has marked as trusted. */
	TRUSTED_LENDER: NEIGHBOR_WORDS.TRUSTED_LENDER,
} as const;

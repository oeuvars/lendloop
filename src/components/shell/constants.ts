import type { ThemeName } from "@/components/ui/types";
import { APP_ROUTES } from "@/lib/routes/constants";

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
	/** Link that jumps past the top bar. */
	SKIP_LABEL: "Skip to content",

	/** Every listed tool. */
	TOOLS: { href: APP_ROUTES.TOOLS, label: "Tools" },

	/** The person's own listings. */
	LISTINGS: { href: APP_ROUTES.LISTINGS, label: "My listings" },

	/** Requests sent. */
	REQUESTS: { href: APP_ROUTES.REQUESTS, label: "My requests" },

	/** Requests received. */
	INCOMING: { href: APP_ROUTES.INCOMING, label: "Incoming" },

	/** Shown to admins only. */
	ADMIN: { href: APP_ROUTES.ADMIN, label: "Admin" },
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
 * The Clerk account button.
 */
export const ACCOUNT_MENU = {
	/** A 44px round target around the avatar. */
	ELEMENTS: { userButtonTrigger: "flex size-11 items-center justify-center rounded-full" },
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

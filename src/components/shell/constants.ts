import {
	IconCircle,
	IconDeviceDesktop,
	IconHome,
	IconInbox,
	IconLogout,
	IconMoon,
	IconSend,
	IconShieldCheck,
	IconStack2,
	IconSun,
	IconTool,
	IconUser,
	type Icon,
} from "@tabler/icons-react";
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
 * Each theme: its name in the sidebar's list of themes, and the action that switches to it in the
 * phone menu, with its icon.
 */
export const THEME_ACTIONS = {
	/** A sun. */
	light: { name: "Light", label: "Use light theme", icon: IconSun },

	/** A crescent moon. */
	dark: { name: "Dark", label: "Use dark theme", icon: IconMoon },

	/** A screen on a stand. */
	system: { name: "System", label: "Follow device theme", icon: IconDeviceDesktop },
} as const satisfies Record<ThemeName, { name: string; label: string; icon: Icon }>;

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
 * The account actions that are not themes, with their icons.
 */
export const ACCOUNT_ACTIONS = {
	/** Opens the account dialog. A person's head and shoulders. */
	MANAGE: { label: "Manage account", icon: IconUser },

	/** Opens the list of themes in the sidebar. */
	THEME: { label: "Theme" },

	/** Ends the session. An arrow leaving a box. */
	SIGN_OUT: { label: "Sign out", icon: IconLogout },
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

/**
 * The desktop sidebar's remembered choice.
 */
export const SIDEBAR_PREFERENCE = {
	/** The `localStorage` key that holds whether the sidebar is expanded. */
	STORAGE_KEY: "lendloop-sidebar-open",
} as const;

/**
 * The sidebar's drawings, from Tabler.
 */
export const SIDEBAR_ICONS = {
	/** Width and height in pixels. */
	SIZE: 16,

	/** Stroke width on Tabler's 24px grid. */
	STROKE_WIDTH: 1.75,

	/** The drawing of each destination, by its route. */
	BY_ROUTE: {
		[APP_ROUTES.HOME]: IconHome,
		[APP_ROUTES.TOOLS]: IconTool,
		[APP_ROUTES.LISTINGS]: IconStack2,
		[APP_ROUTES.REQUESTS]: IconSend,
		[APP_ROUTES.INCOMING]: IconInbox,
		[APP_ROUTES.ADMIN_LOANS]: IconShieldCheck,
	},

	/** For a destination without its own drawing. */
	FALLBACK: IconCircle,
} as const;

/**
 * The curved rail between a link and its places, as cybership/v2 draws it.
 */
export const SIDEBAR_CONNECTOR = {
	/** From the link down into the place that shows. */
	ACTIVE_ELBOW: "M10.5 0V10.2C10.5 11.0525 10.5006 11.6467 10.5384 12.1093C10.5755 12.5632 10.6446 12.824 10.7452 13.0215C10.9609 13.4448 11.3052 13.7891 11.7285 14.0048C11.926 14.1054 12.1868 14.1745 12.6407 14.2116C13.1033 14.2494 13.6975 14.25 14.55 14.25H19V15.75H14.55C13.7223 15.75 13.0564 15.7506 12.5185 15.7066C11.9719 15.662 11.4918 15.5676 11.0475 15.3413C10.3419 14.9817 9.76825 14.4081 9.40873 13.7025C9.18239 13.2582 9.08803 12.7781 9.04336 12.2315C8.99942 11.6936 9 11.0277 9 10.2V0H10.5Z",
	/** The arrow of a hovered place above the one that shows. */
	BRANCH_HOVER: "M11.5 15.2751C11.8158 15.3745 12.1522 15.4267 12.5185 15.4566C13.0494 15.5 13.705 15.5 14.5179 15.5H17.9393L16.2197 17.2197C15.9268 17.5126 15.9268 17.9874 16.2197 18.2803C16.5126 18.5732 16.9874 18.5732 17.2803 18.2803L20.2803 15.2803C20.5732 14.9874 20.5732 14.5126 20.2803 14.2197L17.2803 11.2197C16.9874 10.9268 16.5126 10.9268 16.2197 11.2197C15.9268 11.5126 15.9268 11.9874 16.2197 12.2803L17.9393 14H14.55C13.6975 14 13.1033 13.9994 12.6407 13.9616C12.1868 13.9245 11.926 13.8554 11.7285 13.7548C11.6495 13.7145 11.5732 13.6697 11.5 13.6208V15.2751Z",
	/** The arrow of a hovered place below the one that shows. */
	AFTER_HOVER: "M9 7.75C9 7.33579 9.33579 7 9.75 7C10.1642 7 10.5 7.33579 10.5 7.75V9.95C10.5 10.8025 10.5006 11.3967 10.5384 11.8593C10.5755 12.3132 10.6446 12.574 10.7452 12.7715C10.961 13.1948 11.3052 13.539 11.7285 13.7548C11.926 13.8554 12.1868 13.9245 12.6407 13.9616C13.1033 13.9994 13.6975 14 14.55 14H17.9393L16.2197 12.2803C15.9268 11.9874 15.9268 11.5126 16.2197 11.2197C16.5126 10.9268 16.9874 10.9268 17.2803 11.2197L20.2803 14.2197C20.5732 14.5126 20.5732 14.9874 20.2803 15.2803L17.2803 18.2803C16.9874 18.5732 16.5126 18.5732 16.2197 18.2803C15.9268 17.9874 15.9268 17.5126 16.2197 17.2197L17.9393 15.5H14.5179C13.705 15.5 13.0494 15.5 12.5185 15.4566C11.9719 15.412 11.4918 15.3176 11.0475 15.0913C10.3419 14.7317 9.76825 14.1581 9.40873 13.4525C9.18239 13.0082 9.08803 12.5281 9.04336 11.9815C8.99999 11.4506 8.99999 10.795 9 9.98212V7.75Z",
	/** The head of the arrow into the place that shows. */
	ARROW_HEAD: "M17 12L20 15L17 18",
	/** The stem under the link whose place shows. */
	STEM: "M9 24.75C9 24.3358 9.33579 24 9.75 24C10.1642 24 10.5 24.3358 10.5 24.75V28H9V24.75Z",
} as const;

/**
 * The look of the sidebar's account menu, after cybership/v2.
 */
export const SIDEBAR_MENU = {
	/** The floating list, and the list of themes beside it. A fill sets it apart, without a border. */
	CONTENT_CLASSES: "min-w-40 rounded-panel border-0 bg-surface p-1",

	/** One choice: words at the left, its drawing at the right. Forced colors, which drop the fill, outline it. */
	ITEM_CLASSES:
		"flex min-h-8 cursor-pointer select-none items-center gap-2 rounded-panel px-2 text-[13px] text-ink outline-none transition-colors data-highlighted:bg-surface-raised data-[state=open]:bg-surface-raised forced-colors:data-highlighted:outline pointer-coarse:min-h-11",

	/** The space between groups of choices. */
	SEPARATOR_CLASSES: "h-2",
} as const;

import { APP_ROUTES, PUBLIC_ROUTES } from "../src/lib/routes/constants";

/**
 * Where a run reaches the app and how long it may take.
 */
export const E2E_RUN = {
	/** Address of the app under test, where `pnpm start` serves the production build. */
	APP_ADDRESS: "http://localhost:3000",

	/** Address of the development server, which alone serves the style guide. */
	STYLE_GUIDE_ADDRESS: "http://localhost:3001",

	/** Where screenshots of failures go. Git ignores it along with the rest of `node_modules`. */
	OUTPUT_DIR: "node_modules/.cache/playwright",

	/** Longest one test may run (in milliseconds). The lending test covers three email waits. */
	TEST_TIMEOUT_MS: 5 * 60_000,

	/** Longest the whole run may take (in milliseconds), so that it ends with a report and not a kill. */
	RUN_TIMEOUT_MS: 18 * 60_000,

	/** Failures after which the run stops, because every further minute is billed. */
	MAX_FAILURES: 25,

	/** Longest one action, navigation or assertion waits on the app (in milliseconds). */
	UI_TIMEOUT_MS: 30_000,

	/** Longest a server may take to answer (in milliseconds). */
	SERVER_START_TIMEOUT_MS: 120_000,
} as const;

/**
 * The local mail catcher.
 */
export const MAILPIT = {
	/** Endpoint that searches the caught messages. */
	SEARCH_URL: "http://localhost:8025/api/v1/search",

	/** Endpoint that gives one caught message, once the message's id is added. */
	MESSAGE_URL: "http://localhost:8025/api/v1/message/",

	/** Finds the address in the text part of an email, which holds one. */
	LINK_PATTERN: /https?:\/\/\S+/,

	/** Longest wait for one email (in milliseconds). The first delivery retry comes after 30 seconds. */
	DELIVERY_TIMEOUT_MS: 60_000,
} as const;

/**
 * Subject lines the app sends, by the event behind them.
 */
export const EMAIL_SUBJECT = {
	/** To the lender when a request arrives. */
	REQUESTED: (toolName: string) => `A neighbor asked to borrow your ${toolName}`,

	/** To the borrower when the lender approves. */
	APPROVED: (toolName: string) => `Your request for the ${toolName} was approved`,

	/** To the borrower when the lender declines, or approves somebody else for the same days. */
	DECLINED: (toolName: string) => `Your request for the ${toolName} was declined`,

	/** To the lender when the borrower calls a request off. */
	CANCELLED: (toolName: string) => `A request for your ${toolName} was cancelled`,

	/** To the borrower when the lender marks the tool returned. */
	RETURNED: (toolName: string) => `Your loan of the ${toolName} is closed`,

	/** To the operations address when a workflow fails. */
	WORKFLOW_FAILED: (workflow: string) => `LendLoop workflow failed: ${workflow}`,
} as const;

/**
 * Names of the test users.
 */
export const TEST_PEOPLE = {
	/** First name for each role. */
	FIRST_NAME: { lender: "Lender", borrower: "Borrower", rival: "Rival", admin: "Admin" },

	/** Last name they share. */
	LAST_NAME: "Example",
} as const;

/**
 * The demo board of `seed:fill`, which the workflow loads before the app is built.
 */
export const DEMO_BOARD = {
	/** Neighbor who lends tools that are out, waiting and on their way. */
	BUSY_LENDER: "Barbarian",

	/** The one overdue loan, whose reminder is due on the day the board is seeded. */
	OVERDUE: {
		SUBJECT_PATTERN: /^The Roof ladder is \d+ days overdue$/,
		BORROWER_ADDRESS: "witch@anurag.gg",
	},
} as const;

/**
 * Where the operations emails go, as `.env.example` sets it.
 */
export const OPERATIONS_ADDRESS = "ops@lendloop.example";

/**
 * Pages the accessibility and layout tests open.
 */
export const PAGE_SETS = {
	/** Anyone can open these. */
	PUBLIC: [PUBLIC_ROUTES.HOME, PUBLIC_ROUTES.SIGN_IN],

	/** The pages of a signed-in neighbor. */
	NEIGHBOR: [
		APP_ROUTES.HOME,
		APP_ROUTES.TOOLS,
		APP_ROUTES.LISTINGS,
		APP_ROUTES.LISTING_NEW,
		APP_ROUTES.REQUESTS,
		APP_ROUTES.INCOMING,
	],

	/** Lists whose first row opens a detail page. */
	WITH_DETAIL: [APP_ROUTES.TOOLS, APP_ROUTES.LISTINGS, APP_ROUTES.REQUESTS, APP_ROUTES.INCOMING],

	/** The pages of an admin. */
	ADMIN: [APP_ROUTES.ADMIN_LOANS, APP_ROUTES.ADMIN_LISTINGS, APP_ROUTES.ADMIN_LENDERS, APP_ROUTES.ADMIN_AUTOMATION],
} as const;

/**
 * What the accessibility scan checks.
 */
export const ACCESSIBILITY = {
	/** WCAG 2.1 levels A and AA. */
	TAGS: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],

	/** Clerk draws its own widget, which this repository cannot change. */
	EXCLUDED: ".cl-rootBox",

	/** Color schemes every page is scanned in. */
	SCHEMES: ["light", "dark"],

	/** axe marks this rule experimental and leaves it off unless it is asked for. */
	DISABLED_RULES: ["label-content-name-mismatch"],

	/**
	 * The one color pair below the contrast ratio that the design keeps: cream on orange, 2.46 to 1.
	 * Every other contrast failure still fails the scan.
	 */
	ACCEPTED_CONTRAST: { rule: "color-contrast", foreground: "#fff8ec", background: "#ff7a29" },
} as const;

/**
 * Tags that pick which tests a browser runs.
 */
export const TAGS = {
	/** Needs no session. WebKit keeps none over plain http, so it runs these alone. */
	SIGNED_OUT: "@signed-out",
} as const;

/**
 * The screens the layout test measures, besides the one of the project's device (in CSS pixels).
 */
export const LAYOUT = {
	/** The narrowest width the app supports. */
	NARROWEST: { width: 320, height: 640 },
} as const;

/**
 * Screenshots compared against the committed ones.
 */
export const VISUAL = {
	/** The moment the browser's clock is held at, so that dates on the sample pages do not move. */
	CLOCK: "2026-01-15T06:00:00.000Z",

	/** Screen sizes every page is drawn at (in CSS pixels). */
	SCREENS: {
		desktop: { width: 1280, height: 800 },
		phone: { width: 390, height: 844 },
	},

	/** Public pages that hold nothing a test run changes. */
	APP_PATHS: { "sign-in": PUBLIC_ROUTES.SIGN_IN, "not-found": "/no-such-page" },

	/** Sample pages of the style guide, which run on fixed data. */
	STYLE_GUIDE_PATHS: {
		"sample-loans": "/styleguide/sample/loans",
		"sample-table": "/styleguide/sample/table",
		"sample-nothing": "/styleguide/sample/nothing",
	},

	/** Hides the development server's own badge. */
	STYLE_FILE: "e2e/visual.css",

	/** Share of pixels that may differ, which absorbs antialiasing. */
	MAX_DIFF_PIXEL_RATIO: 0.002,
} as const;

/**
 * The concurrency tests against the real backend.
 */
export const RACE = {
	/** Executions that claim one notification at the same moment. */
	CLAIMANTS: 25,
} as const;

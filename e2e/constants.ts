/**
 * Where a run reaches the app and how long it may take.
 */
export const E2E_RUN = {
	/** Address of the app under test, where `pnpm dev` serves it. */
	APP_ADDRESS: "http://localhost:3000",

	/** Where screenshots go. Git ignores it along with the rest of `node_modules`. */
	OUTPUT_DIR: "node_modules/.cache/playwright",

	/** Longest the whole test may run (in milliseconds). It covers three email waits. */
	TEST_TIMEOUT_MS: 5 * 60_000,

	/** Longest one action or assertion waits on the app (in milliseconds). */
	UI_TIMEOUT_MS: 30_000,

	/** Longest the dev server may take to answer (in milliseconds). */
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

	/** To the borrower when the lender marks the tool returned. */
	RETURNED: (toolName: string) => `Your loan of the ${toolName} is closed`,
} as const;

/**
 * Profile names of the two test users.
 */
export const TEST_PEOPLE = {
	/** First name for each role. */
	FIRST_NAME: { lender: "Lender", borrower: "Borrower" },

	/** Last name both share. */
	LAST_NAME: "Example",
} as const;

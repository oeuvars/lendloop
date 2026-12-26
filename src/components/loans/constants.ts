/**
 * The three sections that show loans.
 */
export const LOAN_SECTIONS = {
	/** What needs the person now. */
	HOME: {
		/** Heads the list, and names it in the back link of a phone. */
		title: "Loans",
		/** Said while the list loads. */
		loadingLabel: "Loading your loans",
		/** Said by the opened pane while the loan is on its way. */
		openedLoadingLabel: "Loading the loan",
	},

	/** Requests for the person's tools. */
	INCOMING: {
		/** Heads the list, and names it in the back link of a phone. */
		title: "Incoming",
		/** Said while the list loads. */
		loadingLabel: "Loading incoming requests",
		/** Said by the opened pane while the request is on its way. */
		openedLoadingLabel: "Loading the request",
	},

	/** Requests the person sent. */
	REQUESTS: {
		/** Heads the list, and names it in the back link of a phone. */
		title: "My requests",
		/** Said while the list loads. */
		loadingLabel: "Loading your requests",
		/** Said by the opened pane while the request is on its way. */
		openedLoadingLabel: "Loading the request",
	},
} as const;

/**
 * What the opened pane says when the address names no loan the person can open.
 */
export const LOAN_NOT_FOUND = {
	/** Follows a title that says what was not found. The lists hold only the newest closed loans. */
	REASON: "It may belong to someone else, it may be too old to show here, or the link may be wrong.",
} as const;

/**
 * What Home offers a person with no open loan.
 */
export const FIRST_DAY = {
	/** How many free tools show under "Borrow a tool". */
	TOOL_COUNT: 4,
} as const;

/**
 * The two sections that list loans beside the opened one.
 */
export const LOAN_SECTIONS = {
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

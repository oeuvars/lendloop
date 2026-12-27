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

/**
 * Copy and layout settings for the empty My requests page.
 */
export const EMPTY_REQUESTS = {
	/** Heads the page. */
	TITLE: "When do you need a tool?",

	/** Follows the heading. */
	NOTE: "Choose the days first and see what is free on all of them.",

	/** Heading shown if loading free tools fails. */
	FAILURE: "Free tools could not load",

	/** Read while free tools load. */
	LOADING: "Loading free tools",

	/** Number of placeholder cards shown while free tools load. */
	PLACEHOLDER_CARDS: 10,

	/** How wide a card picture is drawn, roughly, which picks the file to load. */
	PICTURE_SIZES: "(min-width: 64rem) 14rem, 45vw",
} as const;

/**
 * Copy and layout settings for the empty Incoming page.
 */
export const EMPTY_INCOMING = {
	/** Heads the page when the person has listed tools. */
	TITLE: "Nobody has asked yet",

	/** Explains how requests arrive, under the rows. */
	FOOTNOTE: "A request appears here and in your email. You can also turn it down.",

	/** Read while the person's listings load. */
	LOADING: "Loading your listings",

	/** How wide a row picture is drawn, roughly, which picks the file to load. */
	PICTURE_SIZES: "(min-width: 40rem) 10rem, 90vw",

	/** Words shown when a tool has neither a photo nor a studio render. */
	NO_PICTURE: "No picture",
} as const;

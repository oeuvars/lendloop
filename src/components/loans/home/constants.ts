/**
 * Fixed words of Home. A sentence that takes a name or a number is written where it is used, because a name
 * that a person typed must never be read as the pattern of a replacement.
 */
export const HOME_WORDS = {
	/** Heads the rows of the loans that come next. */
	NEXT_TITLE: "Next",

	/** Takes back a tool that is out. */
	MARK_RETURNED: "Mark returned",

	/** The outlined button of one request. */
	DECLINE: "Decline",

	/** The link to the one request that has no card. */
	MORE_REQUEST: "See 1 more request",

	/** Heads the tools that can be borrowed today. */
	FREE_TITLE: "Free today",

	/** Follows a count of one. */
	TOOL_ONE: "1 tool",

	/** Leads to the list of tools. */
	BROWSE: "Browse tools",

	/** Said when every tool of a neighbor is out. */
	NONE_FREE: "Every tool is out today.",

	/** Follows `NONE_FREE`. */
	LATER_DAY: "You can still ask for a later day.",

	/** Said when no neighbor has listed a tool. */
	NONE_LISTED: "Your neighbors have not listed a tool yet.",

	/** Leads to the form for a new listing. */
	LIST_A_TOOL: "List a tool",

	/** Heads the failure of the free tools. */
	FREE_FAILURE: "The free tools could not load",

	/** The filled button of the offer. */
	PICK_DAYS: "Pick your days",

	/** Heads the other free tools of the offer. */
	ALSO_FREE_TITLE: "Also free",

	/** The mark at the end of a row of `ALSO_FREE_TITLE`. */
	ASK: "Ask",

	/** Heads the categories of the offer. */
	LEND_TITLE: "What could you lend?",

	/** Under the categories. */
	LEND_NOTE: "You answer every request yourself, and a borrower sees your email only after you approve.",

	/** Read over the placeholder of the page. */
	LOADING: "Loading your loans",

	/** Read over the placeholder of the free tools. */
	LOADING_FREE: "Loading the free tools",
} as const;

/**
 * How many things Home shows of each kind.
 */
export const HOME_COUNTS = {
	/** Rows of free tools beside the day. */
	FREE_ROWS: 6,

	/** Rows of other free tools under the offer. */
	ALSO_FREE_ROWS: 5,

	/** Cards in the placeholder of the page. */
	PLACEHOLDER_CARDS: 2,

	/** Rows under "Next" in the placeholder of the page. */
	PLACEHOLDER_ROWS: 3,
} as const;

/**
 * The name of a tool on a request card.
 */
export const HOME_CARD_NAME = {
	/** The most characters a name may have to be set large on a card that is not wide. */
	LARGE_UP_TO: 24,
} as const;

/**
 * How wide the large pictures are drawn, roughly, which picks the file to load.
 */
export const HOME_PICTURE_SIZES = {
	/** On a request card that shares its row. */
	CARD: "(min-width: 64rem) 17rem, 50vw",

	/** On a request card that has its row to itself. */
	SPANNING_CARD: "(min-width: 64rem) 37rem, 50vw",

	/** Beside the headline of the offer, or above its text on a phone. */
	OFFER: "(min-width: 64rem) 35rem, 90vw",
} as const;

/**
 * What Home looks for in itself to give the focus after an answer.
 */
export const HOME_FOCUS = {
	/** The card of the tool `{toolId}`. */
	CARD: '[data-slot="request-card"][data-tool-id="{toolId}"]',

	/** The link of the row of the loan `{loanId}`. */
	ROW_LINK: '[data-loan-id="{loanId}"] [data-slot="next-loan-link"]',

	/** The headline, once no card waits. */
	HEADLINE: "h1",
} as const;

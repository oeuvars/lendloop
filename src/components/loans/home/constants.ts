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
} as const;

/**
 * Classes that the content of Home and its placeholders share, so that one cannot drift from the other.
 */
export const HOME_LAYOUT = {
	/** The grid of request cards, inside a container. */
	CARD_GRID: "grid gap-3 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-5",

	/** One row under "Next". From a wide pane it has a column for the button. */
	NEXT_ROW:
		"grid min-h-18 grid-cols-[3rem_3.5rem_minmax(0,1fr)] content-center items-center border-t py-3 pane-wide:grid-cols-[5.75rem_3.5rem_minmax(0,1fr)_auto] pane-wide:py-2",

	/** The grid of free tools beside the day. */
	FREE_GRID: "mt-4.5 grid max-w-5xl gap-x-8 @min-[36rem]:grid-cols-2 @min-[56rem]:grid-cols-3",

	/** The box of the button under the free tools. */
	FREE_ACTION: "max-w-5xl border-t pt-5.5",

	/** The box of the large picture of the offer. */
	OFFER_PICTURE:
		"mt-4 h-50 w-full @min-[40rem]/pane:absolute @min-[40rem]/pane:top-10 @min-[40rem]/pane:right-[max(3.5rem,100%-122.5rem)] @min-[40rem]/pane:mt-0 @min-[40rem]/pane:h-68 @min-[40rem]/pane:w-[38cqi] @min-[64rem]/pane:h-87.5 @min-[64rem]/pane:w-[min(35rem,40cqi)]",

	/** The sentence under the headline of the offer. */
	OFFER_TEXT: "mt-5.5 max-w-104 text-balance wrap-anywhere text-lead",

	/** The buttons of the offer. */
	OFFER_BUTTONS: "mt-7 flex flex-wrap gap-2.5",

	/** The half of the offer with the other free tools. */
	ALSO_FREE_SECTION:
		"min-w-0 border-b px-6 py-8 pane-wide:px-10 pane-wide:py-9 @min-[75rem]/pane:border-r @min-[75rem]/pane:border-b-0",
} as const;

/**
 * What the placeholder of Home takes its shape from.
 */
export const HOME_SHAPE = {
	/** Key under which this browser keeps the shape Home last had. */
	STORAGE_KEY: "lendloop-home-shape",

	/** The shape before this browser has seen Home. */
	DEFAULT: {
		layout: "day",
		cardCount: 2,
		rowButtons: [false, false, false],
		hasLateLine: false,
		hasMoreRequests: false,
	},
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

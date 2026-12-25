/**
 * The section that shows every tool.
 */
export const TOOL_SECTION = {
	/** Heads the list, and names it in the back link of a phone. */
	title: "Tools",
	/** Said while the list loads. */
	loadingLabel: "Loading tools",
	/** Said by the opened pane while the tool is on its way. */
	openedLoadingLabel: "Loading the tool",
} as const;

/**
 * Words about a choice of days that stand in more than one place.
 */
export const REQUEST_WORDS = {
	/** Said while the chosen day can be followed by the next. */
	EXTEND: "Choose a later day to extend it.",

	/** Says how long a request can be taken back. */
	CANCEL_UNTIL: "You can cancel until the loan starts.",
} as const;

/**
 * The keys that move through the days of a tool's calendar.
 */
export const CALENDAR_KEYS = {
	/** Days each arrow moves by. */
	STEPS: new Map([
		["ArrowLeft", -1],
		["ArrowRight", 1],
		["ArrowUp", -7],
		["ArrowDown", 7],
	]),

	/** Days after Monday that each key goes to, in the same week. */
	WEEK_ENDS: new Map([
		["Home", 0],
		["End", 6],
	]),

	/** Pages each key turns by. */
	PAGE_TURNS: new Map([
		["PageUp", -1],
		["PageDown", 1],
	]),
} as const;

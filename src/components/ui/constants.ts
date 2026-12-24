import type { LoanDisplayStatus, StatusDisplay, ToolAvailability } from "./types";

/**
 * Palette values needed outside CSS. `globals.css` holds the full palette.
 */
export const THEME_COLORS = {
	/** Light ground, used for the browser's own chrome. */
	LIGHT_GROUND: "#e6e8eb",
} as const;

/**
 * Custom scale names from `globals.css` that the class merger has to recognise.
 */
export const TAILWIND_SCALE = {
	/** Names that follow `text-` and set type rather than color. */
	TEXT: ["display-1", "display-2", "title", "heading", "body", "small", "data", "data-small"],
	/** Names that follow `rounded-`. */
	RADIUS: ["panel"],
} as const;

/**
 * Words and tones for every status, so no screen invents its own.
 */
export const STATUS_DISPLAY = {
	/** Loan statuses, including the derived overdue state. */
	LOAN: {
		/** Waiting for the lender's decision. */
		requested: { label: "Requested", tone: "pending" },
		/** Accepted by the lender and not yet returned. */
		approved: { label: "Approved", tone: "normal" },
		/** Turned down by the lender or by a conflicting approval. */
		declined: { label: "Declined", tone: "quiet" },
		/** Withdrawn by the borrower. */
		cancelled: { label: "Cancelled", tone: "quiet" },
		/** The start date passed with no answer. */
		expired: { label: "Expired", tone: "quiet" },
		/** Back with the lender. */
		returned: { label: "Returned", tone: "quiet" },
		/** Approved, and the end date is in the past. */
		overdue: { label: "Overdue", tone: "alert" },
	} satisfies Record<LoanDisplayStatus, StatusDisplay>,

	/** Tool availability. */
	TOOL: {
		/** Free to borrow today. */
		available: { label: "Available", tone: "normal" },
		/** A neighbor has it today. */
		"on-loan": { label: "On loan", tone: "quiet" },
	} satisfies Record<ToolAvailability, StatusDisplay>,
} as const;

/**
 * Drawing of the icons, all on one grid.
 */
export const GLYPH = {
	/** Width and height of the drawing grid, and the default rendered size in pixels. */
	GRID: 16,
	/** Stroke width in grid units. */
	STROKE_WIDTH: 1.5,
	/** Arrow pointing up and to the right. */
	ARROW_UP_RIGHT: "M3.5 12.5 12 4M5 3.75h7.25V11",
	/** Chevron pointing down. */
	CHEVRON_DOWN: "M3.5 6 8 10.5 12.5 6",
	/** Chevron pointing left. */
	CHEVRON_LEFT: "M10 3.5 5.5 8l4.5 4.5",
	/** Chevron pointing right. */
	CHEVRON_RIGHT: "M6 3.5 10.5 8 6 12.5",
	/** Check mark. */
	CHECK: "M3 8.5 6.5 12 13 4.5",
	/** Diagonal cross. */
	CLOSE: "M3.5 3.5l9 9M12.5 3.5l-9 9",
	/** Three horizontal lines. */
	MENU: "M2 4h12M2 8h12M2 12h12",
	/** Solid wedge that marks the current row. Filled, not stroked. */
	POINTER: "M2 4.5 14 8 2 11.5Z",
} as const;

/**
 * Drawing of the plus-shaped registration mark.
 */
export const REGISTRATION_MARK = {
	/** Width and height in pixels. */
	SIZE: 15,
	/** Stroke width in pixels. */
	STROKE_WIDTH: 1.5,
	/** The two crossing strokes. */
	PATH: "M7.5 0V15M0 7.5H15",
} as const;

/**
 * The Code 39 symbology. Each pattern lists nine elements, alternating bar and space
 * and starting with a bar, where `w` is wide and `n` is narrow.
 */
export const CODE39 = {
	/** Width of a narrow element, also the gap between characters. */
	NARROW_UNITS: 1,
	/** Width of a wide element. */
	WIDE_UNITS: 3,
	/** Character that starts and stops every barcode. It cannot appear in a value. */
	DELIMITER: "*",
	/** Element pattern of every character the symbology carries. */
	PATTERNS: {
		"0": "nnnwwnwnn",
		"1": "wnnwnnnnw",
		"2": "nnwwnnnnw",
		"3": "wnwwnnnnn",
		"4": "nnnwwnnnw",
		"5": "wnnwwnnnn",
		"6": "nnwwwnnnn",
		"7": "nnnwnnwnw",
		"8": "wnnwnnwnn",
		"9": "nnwwnnwnn",
		A: "wnnnnwnnw",
		B: "nnwnnwnnw",
		C: "wnwnnwnnn",
		D: "nnnnwwnnw",
		E: "wnnnwwnnn",
		F: "nnwnwwnnn",
		G: "nnnnnwwnw",
		H: "wnnnnwwnn",
		I: "nnwnnwwnn",
		J: "nnnnwwwnn",
		K: "wnnnnnnww",
		L: "nnwnnnnww",
		M: "wnwnnnnwn",
		N: "nnnnwnnww",
		O: "wnnnwnnwn",
		P: "nnwnwnnwn",
		Q: "nnnnnnwww",
		R: "wnnnnnwwn",
		S: "nnwnnnwwn",
		T: "nnnnwnwwn",
		U: "wwnnnnnnw",
		V: "nwwnnnnnw",
		W: "wwwnnnnnn",
		X: "nwnnwnnnw",
		Y: "wwnnwnnnn",
		Z: "nwwnwnnnn",
		"-": "nwnnnnwnw",
		".": "wwnnnnwnn",
		" ": "nwwnnnwnn",
		$: "nwnwnwnnn",
		"/": "nwnwnnnwn",
		"+": "nwnnnwnwn",
		"%": "nnnwnwnwn",
		"*": "nwnnwnwnn",
	},
} as const;

/**
 * Loading placeholders.
 */
export const SKELETON = {
	/** Rows shown when the caller does not say how many to expect. */
	ROW_COUNT: 3,
} as const;

/**
 * Fixed names in the signed-in frame.
 */
export const NAVIGATION = {
	/** Product name shown as the wordmark. */
	WORDMARK: "LendLoop",
	/** Accessible name of the navigation landmark. */
	LANDMARK_NAME: "Main",
	/** Accessible title of the phone menu. */
	MENU_TITLE: "Menu",
	/** Accessible name of the button that opens the phone menu. */
	OPEN_MENU_NAME: "Open menu",
	/** Accessible name of the button that closes the phone menu. */
	CLOSE_MENU_NAME: "Close menu",
} as const;

/**
 * Words put in front of anything that reports a failure, so color is never the only signal.
 */
export const ERROR_TEXT = {
	/** Opens every error sentence. */
	PREFIX: "Error:",
} as const;

/**
 * Fixed words around a form control.
 */
export const FIELD = {
	/** Marks a control that may be left empty. */
	OPTIONAL: "Optional",
} as const;

/**
 * The live character count of a text area.
 */
export const TEXT_COUNT = {
	/** The count is announced once this many characters or fewer are left. */
	ANNOUNCE_REMAINING: 20,
	/** Follows the limit in the description read on focus. */
	LIMIT: "characters at most",
	/** Follows a remaining count of one. */
	REMAINING_ONE: "character left",
	/** Follows any other remaining count. */
	REMAINING_MANY: "characters left",
} as const;

/**
 * The menu of a select.
 */
export const SELECT = {
	/** Space between the trigger and the menu (in pixels). */
	SIDE_OFFSET: 4,
} as const;

/**
 * The date range calendar.
 */
export const CALENDAR = {
	/** Accessible name of a calendar that sits outside a field. */
	NAME: "Choose dates",
	/** Locale of the dates spoken in the selection sentence. */
	LOCALE: "en-GB",
	/** Shape of a spoken date, for example "3 July 2026". */
	SPOKEN_DATE: { day: "numeric", month: "long", year: "numeric" },
	/** Length of a day (in milliseconds). */
	DAY_MS: 24 * 60 * 60 * 1000,
	/** First column of the grid, where 0 is Sunday. Monday keeps a weekend together. */
	WEEK_STARTS_ON: 1,
	/** Media query from which two months show side by side. Matches the `md` breakpoint. */
	TWO_MONTHS_QUERY: "(min-width: 48rem)",
	/** Accessible name of the legend. */
	LEGEND_NAME: "Key",
	/** Legend word for selected days. */
	SELECTED: "Selected",
	/** Legend word for booked days. */
	BOOKED: "Booked",
	/** Legend word for the current day. */
	TODAY: "Today",
	/** Added to the accessible name of a booked day. */
	BOOKED_SUFFIX: "booked",
	/** Sentence for an empty selection. */
	NONE_SELECTED: "No dates selected.",
	/** Follows a selection of one day. */
	DAY_ONE: "day",
	/** Follows a selection of several days. */
	DAY_MANY: "days",
	/** Says how to grow a one-day selection. The longest range and `DAY_MANY` follow it. */
	EXTEND: "Choose a later day to extend, up to",
} as const;

/**
 * Fixed words of a confirmation dialog.
 */
export const CONFIRM_DIALOG = {
	/** Button that closes the dialog and changes nothing. */
	CANCEL: "Cancel",
	/** Shown when the action fails and the caller does not describe the error. */
	FAILURE: "That did not work. Try again.",
} as const;

/**
 * The category filter.
 */
export const FILTER_CHIPS = {
	/** Accessible name of the navigation landmark. */
	LANDMARK_NAME: "Categories",
} as const;

/**
 * Toast messages.
 */
export const TOAST = {
	/** How long an error stays (in milliseconds). Other toasts use the library's four seconds. */
	ERROR_DURATION_MS: 8000,
	/** Distance from the screen edges from 600px wide (in pixels). */
	OFFSET_PX: 24,
	/** Distance from the screen edges on a phone (in pixels). */
	MOBILE_OFFSET_PX: 16,
	/** Space between stacked toasts (in pixels). */
	GAP_PX: 8,
} as const;

/**
 * The slide switch.
 */
export const SWITCH = {
	/** State word while on. */
	ON: "On",
	/** State word while off. */
	OFF: "Off",
	/** Number of ribs on the moving block. */
	RIB_COUNT: 4,
} as const;

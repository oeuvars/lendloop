import type { LoanDisplayStatus, StatusDisplay, ToolAvailability } from "./types";

/**
 * Palette values needed outside CSS. `globals.css` holds the full palette.
 */
export const THEME_COLORS = {
	/** Light ground, used for the browser's own chrome. */
	LIGHT_GROUND: "#e6e8eb",
} as const;

/**
 * The logo: a carabiner with its gate open, alone or beside the name. The masters, the icons and the
 * numbers it is drawn from are in `brand/instrument/`.
 */
export const LOGO = {
	/** The product name, which is also what a screen reader hears for the logo. */
	NAME: "LendLoop",
	/** Drawing area of the carabiner beside the name. */
	LOCKUP_VIEW_BOX: "5.47 0.33 168.94 47.35",
	/** Drawing area of the carabiner alone. */
	MARK_VIEW_BOX: "5.47 0.33 37.07 47.35",
	/** Center line of the loop, from its nose round to the hinge of the gate. */
	LOOP: "M37.49 20.5L37.87 19.57A11.2 11.2 0 0 0 17.1 11.18L10.13 28.43A11.2 11.2 0 0 0 30.9 36.82",
	/** Center line of the gate, the part that moves, from its hinge to its tip. It is swung into the loop. */
	GATE: "M30.9 36.82L26.58 19.76",
	/** Thickness of the loop and of the gate. */
	LINE_WIDTH: 7.7,
	/** The name as outlines, so that no font loads for it. */
	WORDMARK: "M104.37 37.77Q102.87 37.77 101.62 36.81Q100.36 35.85 99.61 33.66Q98.86 31.46 98.86 27.79Q98.86 24.04 99.61 21.86Q100.36 19.69 101.63 18.73Q102.91 17.77 104.45 17.77Q105.57 17.77 106.49 18.3Q107.41 18.82 108.05 19.99V10.68H112.25V37.32H108.09V35.4Q107.49 36.64 106.53 37.2Q105.57 37.77 104.37 37.77ZM161.01 43.51V18.22H165.14V20.4Q166.3 17.77 168.93 17.77Q170.43 17.77 171.66 18.73Q172.9 19.69 173.65 21.88Q174.4 24.08 174.4 27.79Q174.4 31.46 173.65 33.66Q172.9 35.85 171.65 36.81Q170.39 37.77 168.85 37.77Q167.69 37.77 166.77 37.26Q165.85 36.75 165.21 35.67V43.51H161.01ZM135.58 37.77Q133.59 37.77 132.05 36.81Q130.52 35.85 129.65 33.64Q128.79 31.43 128.79 27.75Q128.79 24.08 129.65 21.9Q130.52 19.72 132.05 18.75Q133.59 17.77 135.58 17.77Q137.61 17.77 139.13 18.75Q140.64 19.72 141.51 21.9Q142.37 24.08 142.37 27.75Q142.37 31.43 141.51 33.64Q140.64 35.85 139.13 36.81Q137.61 37.77 135.58 37.77ZM151.41 37.77Q149.42 37.77 147.88 36.81Q146.35 35.85 145.48 33.64Q144.62 31.43 144.62 27.75Q144.62 24.08 145.48 21.9Q146.35 19.72 147.88 18.75Q149.42 17.77 151.41 17.77Q153.44 17.77 154.95 18.75Q156.47 19.72 157.34 21.9Q158.2 24.08 158.2 27.75Q158.2 31.43 157.34 33.64Q156.47 35.85 154.95 36.81Q153.44 37.77 151.41 37.77ZM74.51 37.77Q72.56 37.77 71.04 36.81Q69.53 35.85 68.68 33.66Q67.84 31.46 67.84 27.79Q67.84 24.11 68.7 21.92Q69.56 19.72 71.06 18.75Q72.56 17.77 74.51 17.77Q76.65 17.77 77.93 18.75Q79.2 19.72 79.82 21.32Q80.44 22.91 80.55 24.77Q80.67 26.63 80.52 28.39H72.04V29.74Q72.04 32.48 72.7 33.53Q73.35 34.58 74.59 34.58Q75.75 34.58 76.22 33.64Q76.69 32.7 76.92 30.49L80.63 30.79Q80.4 34.54 78.72 36.15Q77.03 37.77 74.51 37.77ZM83.48 37.32V18.22H87.64V20.51Q88.32 19.09 89.42 18.43Q90.53 17.77 91.77 17.77Q93.76 17.77 94.92 19.12Q96.08 20.47 96.08 23.21V37.32H91.88V23.92Q91.88 22.39 91.38 21.75Q90.87 21.11 89.93 21.11Q89.03 21.11 88.36 21.73Q87.68 22.35 87.68 24V37.32H83.48ZM54.78 37.32V10.68H59.06V33.72H66.64V37.32H54.78ZM115.78 37.32V10.68H120.05V33.72H127.63V37.32H115.78ZM135.58 34.5Q136.78 34.5 137.44 33.45Q138.09 32.4 138.09 29.74V25.8Q138.09 23.14 137.44 22.09Q136.78 21.04 135.58 21.04Q134.38 21.04 133.72 22.09Q133.07 23.14 133.07 25.8V29.74Q133.07 32.4 133.72 33.45Q134.38 34.5 135.58 34.5ZM151.41 34.5Q152.61 34.5 153.27 33.45Q153.92 32.4 153.92 29.74V25.8Q153.92 23.14 153.27 22.09Q152.61 21.04 151.41 21.04Q150.21 21.04 149.55 22.09Q148.9 23.14 148.9 25.8V29.74Q148.9 32.4 149.55 33.45Q150.21 34.5 151.41 34.5ZM103.13 30Q103.13 32.33 103.75 33.41Q104.37 34.5 105.54 34.5Q106.59 34.5 107.32 33.72Q108.05 32.93 108.05 30.64V25.13Q108.05 22.65 107.32 21.82Q106.59 21 105.54 21Q104.37 21 103.75 22.09Q103.13 23.17 103.13 25.54V30ZM165.21 30.45Q165.21 32.78 165.93 33.64Q166.64 34.5 167.69 34.5Q168.89 34.5 169.51 33.43Q170.13 32.36 170.13 29.96V25.58Q170.13 23.17 169.51 22.09Q168.89 21 167.69 21Q166.64 21 165.93 21.82Q165.21 22.65 165.21 24.86V30.45ZM72.04 25.61V25.73H76.88V25.5Q76.88 22.84 76.32 21.86Q75.75 20.89 74.59 20.89Q73.39 20.89 72.71 21.92Q72.04 22.95 72.04 25.61Z",
} as const;

/**
 * Custom scale names from `globals.css` that the class merger has to recognise.
 */
export const TAILWIND_SCALE = {
	/** Names that follow `text-` and set type rather than color. */
	TEXT: ["display-1", "display-2", "title", "heading", "body", "small", "data", "data-small"],
	/** Names that follow `rounded-`. */
	RADIUS: ["panel", "label"],
	/** Names that follow `w-`, `h-`, `p-` and the other utilities that take a length. */
	SPACING: ["sidebar", "list"],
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
 * The drawing on a round button.
 */
export const ICON_BUTTON = {
	/** Stroke width in glyph grid units, heavier than a glyph's so that it holds at 14px. */
	STROKE_WIDTH: 1.75,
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
 * How a delivery stage writes its count.
 */
export const STAGE_COUNT = {
	/** Locale of the number, which puts a comma between thousands. */
	LOCALE: "en-GB",
	/** Follows a count that stops short of the real one. */
	CAPPED_SUFFIX: "+",
	/** Most characters a count can have and still be set in display type. */
	DISPLAY_MAX_LENGTH: 3,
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

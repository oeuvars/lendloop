import type { LoanDisplayStatus, StatusDisplay, ToolAvailability } from "./types";

/**
 * Palette values needed outside CSS. `globals.css` holds the full palette.
 */
export const THEME_COLORS = {
	/** Light ground, used for the browser's own chrome. */
	LIGHT_GROUND: "#e6e8eb",
} as const;

/**
 * The logo: an open hand with a nut in its palm, alone or beside the name. The masters, the icons and
 * the recipe are in `brand/instrument/`.
 */
export const LOGO = {
	/** The product name, which is also what a screen reader hears for the logo. */
	NAME: "LendLoop",
	/** Drawing area of the hand beside the name. */
	LOCKUP_VIEW_BOX: "5.57 2 183.09 43.81",
	/** Drawing area of the hand alone. */
	MARK_VIEW_BOX: "5.57 2 36.84 43.81",
	/** The fingers, the thumb and the sides of the palm. */
	HAND: "M6.95 12.54 8.66 13.22 12.81 22.73V32.78L16.2 40.53V45.81H12.8V41.22L9.37 33.5V23.25L5.57 14.53L6.14 12.95ZM38.56 25.95H42.41V27.3L38.29 30.67L35.51 36.61L28.63 41.19V45.81H25.24V39.39L32.82 34.31L35.56 28.53ZM31.33 5.34 32.19 5.56 33.17 6.98 30.73 18.69V28.75L28.98 29.56L27.32 25.69V18.63L29.8 6.41ZM21.61 2H22.58L23.77 3.2V20.82L22.13 21.64L20.41 17.72V3.2ZM13.41 6.42 15.1 7.28 18.64 21.48 17.25 22.66 14.63 19.14 11.79 8.09 12.61 6.7Z",
	/** The nut and the hole in it. */
	NUT: "M21.4 25.5 26.77 28.6V34.8L21.4 37.9L16.03 34.8V28.6ZM24.3 31.7C24.3 30.1 23 28.8 21.4 28.8C19.8 28.8 18.5 30.1 18.5 31.7C18.5 33.3 19.8 34.6 21.4 34.6C23 34.6 24.3 33.3 24.3 31.7Z",
	/** The name as outlines, so that no font loads for it. */
	WORDMARK: "M109.87 35.32Q107.99 35.32 106.47 34.31Q104.96 33.3 104.06 31.23Q103.17 29.17 103.17 25.98Q103.17 22.98 103.98 20.98Q104.79 18.97 106.26 17.97Q107.74 16.97 109.7 16.97Q111.28 16.97 112.47 17.63Q113.67 18.3 114.43 19.71Q115.19 21.11 115.49 23.32H115.8Q115.62 22.09 115.46 20.95Q115.3 19.82 115.22 18.8Q115.14 17.78 115.14 16.89V11.79H119.94L119.92 28.34L119.95 34.86H115.73L115.81 29.34H115.56Q115.18 31.32 114.42 32.65Q113.66 33.98 112.53 34.65Q111.41 35.32 109.87 35.32ZM171.96 39.7 171.97 24.01 171.96 17.43H176.2L176.11 22.9H176.35Q176.73 20.87 177.49 19.56Q178.25 18.24 179.41 17.6Q180.57 16.97 182.15 16.97Q184.18 16.97 185.64 17.99Q187.1 19.02 187.88 21.05Q188.66 23.07 188.66 26.07Q188.66 29.25 187.81 31.3Q186.96 33.35 185.5 34.33Q184.03 35.32 182.16 35.32Q180.61 35.32 179.43 34.64Q178.26 33.97 177.5 32.6Q176.75 31.24 176.46 29.22L176.15 29.22Q176.32 30.31 176.46 31.4Q176.59 32.48 176.67 33.49Q176.75 34.5 176.75 35.42V39.7ZM143.93 35.32Q141.45 35.32 139.51 34.31Q137.57 33.3 136.48 31.26Q135.39 29.23 135.39 26.17Q135.39 23 136.52 20.97Q137.65 18.94 139.59 17.96Q141.54 16.97 143.98 16.97Q146.5 16.97 148.42 17.98Q150.34 19 151.42 21.03Q152.5 23.07 152.5 26.16Q152.5 29.33 151.37 31.36Q150.25 33.39 148.31 34.35Q146.36 35.32 143.93 35.32ZM161.98 35.32Q159.5 35.32 157.57 34.31Q155.63 33.3 154.54 31.26Q153.45 29.23 153.45 26.17Q153.45 23 154.58 20.97Q155.71 18.94 157.65 17.96Q159.59 16.97 162.03 16.97Q164.56 16.97 166.48 17.98Q168.4 19 169.48 21.03Q170.55 23.07 170.55 26.16Q170.55 29.33 169.43 31.36Q168.3 33.39 166.36 34.35Q164.42 35.32 161.98 35.32ZM76.89 35.32Q74.52 35.32 72.88 34.62Q71.24 33.93 70.21 32.7Q69.18 31.48 68.72 29.88Q68.25 28.28 68.25 26.47Q68.25 24.57 68.73 22.86Q69.22 21.15 70.22 19.83Q71.23 18.5 72.81 17.73Q74.39 16.97 76.58 16.97Q78.72 16.97 80.28 17.71Q81.84 18.45 82.79 19.79Q83.75 21.12 84.06 22.9Q84.38 24.68 84.06 26.79L72.9 26.97Q73.01 29.21 73.89 30.37Q74.91 31.7 76.94 31.7Q77.87 31.7 78.48 31.45Q79.1 31.2 79.47 30.75Q79.84 30.3 79.99 29.7Q80.14 29.1 80.1 28.42L84.49 28.67Q84.57 29.85 84.22 31.02Q83.86 32.19 82.98 33.15Q82.1 34.12 80.6 34.72Q79.1 35.32 76.89 35.32ZM85.81 34.86V25.38L85.8 17.43H89.91L89.79 24.81H90.06Q90.26 22.15 90.95 20.41Q91.63 18.68 92.88 17.83Q94.14 16.97 96.03 16.97Q98.9 16.97 100.33 18.91Q101.76 20.85 101.76 24.75V34.86H96.97V25.3Q96.97 23.2 96.36 22.17Q95.74 21.14 94.37 21.14Q93.23 21.14 92.38 21.94Q91.53 22.73 91.07 24.46Q90.6 26.18 90.6 29.01V34.86ZM54.79 34.86V12.95H59.59V30.75H68.27V34.86ZM121.96 34.86V12.95H126.76V30.75H135.45V34.86ZM144.03 31.73Q145.19 31.73 145.99 31.11Q146.8 30.49 147.22 29.29Q147.65 28.09 147.65 26.42Q147.65 24.61 147.19 23.36Q146.74 22.11 145.89 21.43Q145.04 20.75 143.84 20.75Q142.71 20.75 141.9 21.38Q141.1 22.01 140.67 23.22Q140.24 24.43 140.24 26.11Q140.24 28.76 141.25 30.24Q142.25 31.73 144.03 31.73ZM162.09 31.73Q163.25 31.73 164.05 31.11Q164.85 30.49 165.28 29.29Q165.7 28.09 165.7 26.42Q165.7 24.61 165.25 23.36Q164.79 22.11 163.94 21.43Q163.09 20.75 161.9 20.75Q160.76 20.75 159.96 21.38Q159.15 22.01 158.72 23.22Q158.3 24.43 158.3 26.11Q158.3 28.76 159.3 30.24Q160.3 31.73 162.09 31.73ZM111.45 31.45Q112.25 31.45 112.93 31.08Q113.62 30.71 114.11 30.01Q114.61 29.32 114.89 28.38Q115.17 27.45 115.17 26.32V26.08Q115.17 25.19 114.98 24.41Q114.8 23.63 114.46 23.01Q114.13 22.38 113.66 21.94Q113.2 21.49 112.64 21.25Q112.07 21.01 111.45 21.01Q110.34 21.01 109.57 21.72Q108.79 22.43 108.41 23.63Q108.02 24.82 108.02 26.29Q108.02 27.73 108.42 28.91Q108.82 30.09 109.59 30.77Q110.35 31.45 111.45 31.45ZM180.43 31.33Q181.56 31.33 182.32 30.65Q183.07 29.96 183.44 28.8Q183.81 27.63 183.81 26.23Q183.81 24.77 183.43 23.61Q183.04 22.45 182.29 21.77Q181.54 21.09 180.43 21.09Q179.64 21.09 178.97 21.44Q178.29 21.79 177.79 22.44Q177.29 23.09 177.01 24.02Q176.72 24.94 176.72 26.12V26.36Q176.72 27.26 176.91 28.01Q177.1 28.77 177.43 29.39Q177.76 30.01 178.23 30.44Q178.69 30.88 179.25 31.11Q179.8 31.33 180.43 31.33ZM73.03 24.25 79.78 24.13Q79.74 23.53 79.6 23.04Q79.31 21.95 78.57 21.37Q77.83 20.79 76.58 20.79Q75.25 20.79 74.43 21.46Q73.6 22.14 73.24 23.37Q73.12 23.78 73.03 24.25Z",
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

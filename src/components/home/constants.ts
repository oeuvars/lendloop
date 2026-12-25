import { PUBLIC_ROUTES } from "@/lib/routes/constants";
import type { RenderSource } from "./types";

/**
 * Places the homepage links to.
 */
export const HOME_LINKS = {
	/** Clerk sign-in and sign-up. */
	SIGN_IN: PUBLIC_ROUTES.SIGN_IN,

	/** Start of the element id of a category's group. */
	CATEGORY_ANCHOR_PREFIX: "category-",
} as const;

/**
 * The page grid every section shares.
 */
export const PAGE_LAYOUT = {
	/** 4 columns inside 20px margins on a phone, 12 columns inside 64px margins on a desktop. */
	GRID: "grid grid-cols-4 gap-x-4 px-5 md:grid-cols-12 md:gap-x-6 md:px-8 lg:px-16",

	/** Empty ground above a section. */
	SECTION_GAP: "mt-28 md:mt-52",

	/** Half that ground, under the opening, whose scroll track already leaves room. */
	FIRST_SECTION_GAP: "mt-14 md:mt-26",
} as const;

/**
 * How the list of free tools is set.
 */
export const TOOL_LIST = {
	/** Rows a category heading takes up, used to balance the two columns. */
	HEADING_ROWS: 2,
} as const;

/**
 * The opening's layout. The `turning` variant in `globals.css` decides the turn in CSS alone,
 * so nothing jumps.
 */
export const OPENING_LAYOUT = {
	/** Scroll distance the drill turns over. */
	TRACK: "turning:h-[190svh]",

	/**
	 * The screen that holds still while the track scrolls past. On a phone the first row takes
	 * whatever the copy leaves, and the drill stands in it.
	 */
	STAGE: "relative min-h-svh grid-rows-[minmax(10rem,1fr)_auto_auto_auto] content-end overflow-clip pt-14 pb-6 md:grid-rows-[auto_1fr_auto_auto] md:pt-28 md:pb-12 turning:sticky turning:top-0",

	/** The layer of the category list, which lies over the stage from tablet width up. */
	OVERLAY: "pointer-events-none z-20 md:col-start-1 md:row-start-1 turning:md:sticky turning:md:top-0 turning:md:h-svh turning:md:self-start",

	/**
	 * The space the drill is placed in: the row above the headline on a phone, and the whole
	 * stage from tablet width up.
	 */
	DRILL_ROOM: "pointer-events-none relative z-10 col-span-4 row-start-1 [container-type:size] md:absolute md:inset-0 md:col-auto md:row-auto",

	/**
	 * Where the whole drill stands in each layout. `--drill-body` is the width from the left of
	 * the battery to the right of the housing, and every position is a point of `DRILL_OUTLINE`.
	 * The body stops where the file would be drawn wider than 1000px, half its largest size.
	 *
	 * On a phone the drill is centred in the space above the headline and shrinks to fit it.
	 * From tablet width its housing meets the right margin.
	 * On a portrait screen of that width the battery ends just below the middle, above the category list.
	 * On a landscape screen the battery stands on the line the headline stands on, lower on a short screen.
	 * From the `lg` width in landscape the battery starts at the middle of the screen, between
	 * the headline and the category list.
	 */
	DRILL: [
		"absolute w-[calc(var(--drill-body)/(var(--drill-right)_-_var(--drill-left)))]",
		"[--drill-max:calc(1000px*(var(--drill-right)_-_var(--drill-left)))]",
		// Phone
		"[--drill-body:min(59vw,var(--drill-max),calc((100cqh_-_1.5rem)*(var(--drill-right)_-_var(--drill-left))/((var(--drill-bottom)_-_var(--drill-top))*var(--drill-aspect))))]",
		"top-1/2 left-1/2 translate-x-[calc((var(--drill-tip)_+_var(--drill-right))*-50%)] translate-y-[calc((var(--drill-top)_+_var(--drill-bottom))*-50%)]",
		// From tablet width
		"md:left-[calc(100%_-_2rem)] md:translate-x-[calc(var(--drill-right)*-100%)] md:translate-y-[calc(var(--drill-bottom)*-100%)]",
		"md:portrait:[--drill-body:min(44vw,33svh,var(--drill-max))] md:portrait:top-[53svh]",
		"md:landscape:[--drill-body:min(57svh,35vw,var(--drill-max))] md:landscape:top-[calc(100svh_-_clamp(1rem,100svh_-_30rem,7.75rem))]",
		// Desktop
		"lg:landscape:left-1/2 lg:landscape:translate-x-[calc(var(--drill-left)*-100%)]",
	].join(" "),

	/** The drawn width of the drill's file in each of those layouts, for the still's `sizes`. */
	DRILL_SIZES: "(min-width: 768px) and (orientation: landscape) min(97vh, 60vw, 1000px), (min-width: 768px) min(75vw, 57vh, 1000px), 100vw",

	/**
	 * The turning drill, which slides as it turns. The slide keeps the battery off the headline
	 * and the drill off the category list, and ends with the whole drill on screen. Each share is
	 * of the file's drawn size: one for a phone, one from tablet width, and a longer way right
	 * on a landscape desktop.
	 */
	TURNING_DRILL: [
		"absolute inset-0 size-full translate-x-[calc(var(--drill-turned,0)*var(--drill-slide-x))] translate-y-[calc(var(--drill-turned,0)*var(--drill-slide-y))]",
		"[--drill-slide-x:7%] [--drill-slide-y:10%]",
		"md:[--drill-slide-x:3%] md:[--drill-slide-y:7%] lg:landscape:[--drill-slide-x:19%]",
	].join(" "),
} as const;

/**
 * How the cutout renders below the opening are sized. Their art leaves about 3 percent of the
 * frame empty on each side, and none is drawn wider than half its largest file.
 */
export const CUTOUT_LAYOUT = {
	/** Draws the file wider than its cell and shifts it left, so the tool itself fills the cell. */
	BLEED: "-ml-[3.19%] h-auto w-[106.38%] max-w-none",

	/** Drops the file by its empty foot, so the tool stands on the bottom of its cell. */
	STAND: "translate-y-[3.06%]",

	/** Holds the torch and sander under 700px, half the sander's largest file. */
	FREE_TOOLS: "max-w-[41rem]",

	/** Holds the tape measure to 850px, half its largest file. */
	TAPE_MEASURE: "max-w-[850px]",

	/** Holds the socket set under 1100px, half its largest file. */
	SOCKET_SET: "max-w-[64rem]",
} as const;

/**
 * Where the drill lies inside its still and first frame, as fractions of the file measured from
 * its top left corner.
 */
export const DRILL_OUTLINE = {
	/** Point of the bit, the leftmost part of the drill. */
	TIP: 0.136,

	/** Left end of the battery, where the body starts. */
	LEFT: 0.368,

	/** Right end of the housing, where the body ends. */
	RIGHT: 0.956,

	/** Top of the drill. */
	TOP: 0.14,

	/** Bottom of the battery. */
	BOTTOM: 0.971,
} as const;

/**
 * The studio renders on the page.
 */
export const RENDERS = {
	/** The drill at the first frame of its turn. */
	DRILL: {
		src: "/renders/drill/still-1000.webp",
		srcSet: "/renders/drill/still-1000.webp 1000w, /renders/drill/still-2000.webp 2000w",
		width: 2000,
		height: 1800,
	},

	/** The torch beside the list of free tools. */
	TORCH: {
		src: "/renders/torch/still-800.webp",
		srcSet: "/renders/torch/still-800.webp 800w, /renders/torch/still-1600.webp 1600w",
		width: 1600,
		height: 1440,
	},

	/** The sheet sander beside the list of free tools. */
	SANDER: {
		src: "/renders/sander/still-700.webp",
		srcSet: "/renders/sander/still-700.webp 700w, /renders/sander/still-1400.webp 1400w",
		width: 1400,
		height: 865,
	},

	/** The tape measure beside the steps of a loan. */
	TAPE_MEASURE: {
		src: "/renders/tape-measure/still-800.webp",
		srcSet: "/renders/tape-measure/still-800.webp 800w, /renders/tape-measure/still-1700.webp 1700w",
		width: 1700,
		height: 1700,
	},

	/** The socket set that stands at the bottom of the page. */
	SOCKET_SET: {
		src: "/renders/socket-set/still-1100.webp",
		srcSet: "/renders/socket-set/still-1100.webp 1100w, /renders/socket-set/still-2200.webp 2200w",
		width: 2200,
		height: 916,
	},
} as const satisfies Record<string, RenderSource>;

/**
 * How the drill turns with the scroll.
 */
export const DRILL_TURN = {
	/** Frames in one turn. */
	FRAME_COUNT: 48,

	/** Gaps between loaded frames, from the first pass to the last. */
	LOADING_STRIDES: [8, 4, 2, 1],

	/** Most frames requested at once. */
	CONCURRENT_REQUESTS: 3,

	/** Folder of the frame sets, completed by the frame size. */
	FRAMES_PATH: "/renders/drill/turn-",

	/** The box each trimmed frame fills inside the full frame. */
	MANIFEST_PATH: "/renders/drill/turn.json",

	/** Long side of a frame for a drawing it covers, in pixels. */
	SMALL_FRAME_SIZE: 900,

	/** Long side of a frame for every larger drawing, in pixels. */
	LARGE_FRAME_SIZE: 2000,

	/** Matches a touch device, whose density is capped to save memory. */
	COARSE_POINTER_QUERY: "(pointer: coarse)",

	/** Most canvas pixels per CSS pixel on a touch device. */
	TOUCH_PIXEL_DENSITY: 2,

	/** Longest wait for an idle moment before loading starts (in milliseconds). */
	IDLE_TIMEOUT_MS: 2000,

	/** Delay used where the browser cannot report an idle moment (in milliseconds). */
	IDLE_FALLBACK_DELAY_MS: 200,

	/** Matches a visitor who asked for reduced motion. */
	REDUCED_MOTION_QUERY: "(prefers-reduced-motion: reduce)",
} as const;

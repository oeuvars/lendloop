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

	/** The screen that holds still while the track scrolls past. */
	STAGE: "relative min-h-svh content-end overflow-clip pt-24 pb-6 md:grid-rows-[auto_1fr_auto_auto] md:pt-28 md:pb-12 turning:sticky turning:top-0",

	/** The layer of the category list, which lies over the stage from tablet width up. */
	OVERLAY: "pointer-events-none z-20 md:col-start-1 md:row-start-1 turning:md:sticky turning:md:top-0 turning:md:h-svh turning:md:self-start",

	/**
	 * Where the drill hangs. `--drill-body` is the width its body takes on screen, and the body
	 * is placed by its left or right edge, so a reframed render changes only `DRILL_OUTLINE`.
	 * The top edge crops through the collar. In landscape the drill stands on the bottom of the
	 * stage like the headline, with its battery just clear of the third line, so `--headline`
	 * repeats `text-display-1`. The battery is 0.66 of the body wide and has to end before the
	 * category list.
	 */
	DRILL: "pointer-events-none absolute top-0 z-10 w-[calc(var(--drill-body)/(var(--drill-right)_-_var(--drill-left)))] translate-x-[calc(var(--drill-left)*-100%)] translate-y-[calc((var(--drill-top)_+_0.23*(var(--drill-bottom)_-_var(--drill-top)))*-100%)] [--drill-body:min(88vw,max(12rem,calc((100svh_-_26rem)*0.83)))] left-[calc(109vw_-_var(--drill-body))] md:portrait:[--drill-body:55svh] md:portrait:left-[calc(60vw_-_var(--drill-body)/2)] md:landscape:[--headline:clamp(2.75rem,1.35rem_+_5.2vw,6rem)] md:landscape:[--drill-body:min(max(82.5svh,30rem),58vw)] lg:landscape:[--drill-body:min(max(82.5svh,30rem),58vw,calc((75vw_-_6.5rem_-_4.5*var(--headline))/0.66))] md:landscape:top-auto md:landscape:bottom-[1svh] md:landscape:translate-y-[calc((1_-_var(--drill-bottom))*100%)] md:landscape:left-[calc(2rem_+_4.5*var(--headline))] lg:landscape:left-[calc(4rem_+_4.5*var(--headline))]",

	/**
	 * The turning drill, which moves right and up as it turns. Without the move its battery
	 * would sweep across the headline.
	 */
	TURNING_DRILL:
		"absolute inset-0 size-full translate-x-[calc(var(--drill-turned,0)*43%)] translate-y-[calc(var(--drill-turned,0)*-8%)] max-xl:landscape:translate-y-[calc(var(--drill-turned,0)*-14%)]",
} as const;

/**
 * Where the drill's body lies inside its still and frames, as fractions of the file measured
 * from its top left corner.
 */
export const DRILL_OUTLINE = {
	/** Left end of the battery. */
	LEFT: 0.409,

	/** Right end of the housing. */
	RIGHT: 0.943,

	/** Top of the bit. */
	TOP: 0.037,

	/** Bottom of the battery. */
	BOTTOM: 0.964,
} as const;

/**
 * The studio renders on the page.
 */
export const RENDERS = {
	/** The drill at the first frame of its turn. */
	DRILL: {
		src: "/renders/drill/still-900.webp",
		srcSet: "/renders/drill/still-900.webp 900w, /renders/drill/still-1800.webp 1800w",
		width: 1800,
		height: 1620,
	},

	/** Close view of the drill's torque collar. */
	DRILL_COLLAR: { src: "/renders/drill/collar.webp", width: 900, height: 900 },

	/** Close view of the drill's controls. */
	DRILL_CONTROLS: { src: "/renders/drill/controls.webp", width: 900, height: 900 },

	/** The tape measure beside the steps of a loan. */
	TAPE_MEASURE: {
		src: "/renders/tape-measure/still-800.webp",
		srcSet: "/renders/tape-measure/still-800.webp 800w, /renders/tape-measure/still-1400.webp 1400w",
		width: 1400,
		height: 1400,
	},

	/** The socket set that stands on the bottom edge of the page. */
	SOCKET_SET: {
		src: "/renders/socket-set/still-1000.webp",
		srcSet: "/renders/socket-set/still-1000.webp 1000w, /renders/socket-set/still-2000.webp 2000w",
		width: 2000,
		height: 1200,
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

	/** Long side of a frame for a touch device or a small drawing, in pixels. */
	SMALL_FRAME_SIZE: 800,

	/** Long side of a frame for every other drawing, in pixels. */
	LARGE_FRAME_SIZE: 1600,

	/** Matches a touch device, which gets small frames to save memory. */
	COARSE_POINTER_QUERY: "(pointer: coarse)",

	/** Longest wait for an idle moment before loading starts (in milliseconds). */
	IDLE_TIMEOUT_MS: 2000,

	/** Delay used where the browser cannot report an idle moment (in milliseconds). */
	IDLE_FALLBACK_DELAY_MS: 200,

	/** Matches a visitor who asked for reduced motion. */
	REDUCED_MOTION_QUERY: "(prefers-reduced-motion: reduce)",
} as const;

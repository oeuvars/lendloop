import { PUBLIC_ROUTES } from "@/lib/routes/constants";
import type { LightLayer, LightName, RenderSource } from "./types";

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

	/** Empty ground above a section. Padding, so each section's ground starts where the last one ends. */
	SECTION_GAP: "pt-28 md:pt-52",

	/** Half that ground, under the opening, whose scroll track already leaves room. */
	FIRST_SECTION_GAP: "pt-14 md:pt-26",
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
	STAGE: "relative isolate min-h-svh grid-rows-[minmax(10rem,1fr)_auto_auto_auto] content-end overflow-clip pt-14 pb-6 md:grid-rows-[auto_1fr_auto_auto] md:pt-28 md:pb-12 turning:sticky turning:top-0",

	/**
	 * The layer of the category list, which lies over the stage from tablet width up. On a phone it
	 * lies below, and is positioned to hold a ground of its own.
	 */
	OVERLAY: "pointer-events-none z-20 max-md:relative md:col-start-1 md:row-start-1 turning:md:sticky turning:md:top-0 turning:md:h-svh turning:md:self-start",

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
 * The shadow the tools cast, away from the light at the top left.
 */
export const TOOL_SHADOW = {
	/** A wide soft shadow and a close one. Both are shorter on a phone, where the tools are small. */
	CAST: "[filter:drop-shadow(6px_12px_13px_rgb(26_32_44/0.18))_drop-shadow(1px_3px_3px_rgb(26_32_44/0.1))] md:[filter:drop-shadow(12px_24px_26px_rgb(26_32_44/0.18))_drop-shadow(2px_5px_5px_rgb(26_32_44/0.1))]",

	/**
	 * The drill's shadow: the wide one alone, a little stronger. The drill is redrawn on every frame
	 * of its turn, and a second shadow doubles the time of a frame on a device that draws without a
	 * graphics chip.
	 */
	TURNING_CAST: "[filter:drop-shadow(6px_12px_13px_rgb(26_32_44/0.2))] md:[filter:drop-shadow(12px_24px_26px_rgb(26_32_44/0.2))]",
} as const;

/**
 * The speckled tile over every section's ground: black and white specks, each as strong as the
 * noise is far from its middle. The ground is near white, so a black speck moves it about five
 * times as far as a white one, and white needs that much more strength to keep the ground's color.
 */
export const GRAIN = {
	/** Width and height of the square tile (in pixels). */
	TILE_SIZE: 256,

	/** Base frequency of the noise, in specks per pixel. */
	FREQUENCY: 1.25,

	/** Layers of noise added together. */
	OCTAVES: 2,

	/** Picks the noise pattern. */
	SEED: 4,

	/** Strength of a black speck at the far end of the noise, from 0 to 1. */
	DARK_ALPHA: 0.097,

	/** Strength of a white speck at the other end, from 0 to 1. */
	LIGHT_ALPHA: 0.524,
} as const;

/**
 * How the daylight is drawn.
 */
export const DAYLIGHT = {
	/**
	 * `svh` for each `vw` of blur, the shape of the 1440 by 900 screen the lights were drawn on.
	 * Without it the blur would be too narrow to soften anything on a tall screen.
	 */
	BLUR_HEIGHT_RATIO: 1.6,
} as const;

/**
 * The colors light and shade are made of, as red, green and blue.
 */
export const LIGHT_TINTS = {
	/** Daylight. */
	WHITE: "255 255 255",

	/** The blue grey of shade. */
	SLATE: "104 116 138",
} as const;

/**
 * The daylight on each section, all from the top left, as layers that each fade by their own CSS
 * mask. Shapes are placed against the section, or the opening's stage, in `vw` and `svh`, so a light
 * scales with the screen.
 */
export const LIGHTS = {
	/**
	 * Slanted patches of shade and light on the opening, thinning toward the drill. The low shade is
	 * left out on a phone, where the copy lies over it.
	 */
	slant: [
		{
			/** Fades at the bottom only, as the page starts at the top. */
			className: "[mask-image:linear-gradient(#000_80%,transparent)]",
			/** The patches, from the large shade in the corner down. */
			shapes: [
				{ left: "-16vw", top: "-40svh", width: "66vw", height: "66svh", tint: LIGHT_TINTS.SLATE, strength: 0.34, blur: 4.4, transform: "rotate(-27deg)", isEllipse: true },
				{ left: "24vw", top: "-7svh", width: "max(40vw, 64svh)", height: "15svh", tint: LIGHT_TINTS.WHITE, strength: 0.7, blur: 1.8, transform: "rotate(-27deg)", isEllipse: true },
				{ left: "30vw", top: "6svh", width: "max(30vw, 48svh)", height: "11svh", tint: LIGHT_TINTS.SLATE, strength: 0.22, blur: 2.1, transform: "rotate(-27deg)", isEllipse: true },
				{ left: "44vw", top: "-12svh", width: "max(22vw, 35svh)", height: "9svh", tint: LIGHT_TINTS.SLATE, strength: 0.22, blur: 1.7, transform: "rotate(-27deg)", isEllipse: true },
				{ left: "6vw", top: "30svh", width: "max(30vw, 48svh)", height: "12svh", tint: LIGHT_TINTS.WHITE, strength: 0.6, blur: 1.8, transform: "rotate(-27deg)", isEllipse: true },
				{ left: "10vw", top: "42svh", width: "max(22vw, 35svh)", height: "9svh", tint: LIGHT_TINTS.SLATE, strength: 0.22, blur: 1.4, transform: "rotate(-27deg)", isEllipse: true },
				{ left: "52vw", top: "12svh", width: "max(16vw, 26svh)", height: "8svh", tint: LIGHT_TINTS.SLATE, strength: 0.16, blur: 1.7, transform: "rotate(-27deg)", isEllipse: true },
				{ left: "-10vw", top: "58svh", width: "40vw", height: "30svh", tint: LIGHT_TINTS.SLATE, strength: 0.16, blur: 3.9, transform: "rotate(-27deg)", isEllipse: true, isWideOnly: true },
			],
		},
	],

	/**
	 * Rays fanning from one point above the top left, behind the torch and the sander, with the shade
	 * between them laid over. Each ray hangs by the middle of its top edge.
	 */
	rays: [
		{
			/**
			 * Fades in from above and is gone before the lower half of the list. From tablet width it thins
			 * across the list's columns, where white only lifts the text, though not on a tall screen, which
			 * has too little width to show the fan otherwise. A phone's tools span the screen, so there the
			 * source moves left to put a ray behind each.
			 */
			className: "max-md:-left-[28vw] portrait:[--blur-share:0.5] [mask-image:linear-gradient(transparent,#000_10svh,#000_26svh,transparent_52svh)] md:[mask-image:linear-gradient(transparent,rgb(0_0_0/0.45)_11svh,#000_20svh,#000_50svh,transparent_84svh),linear-gradient(to_right,#000_30%,rgb(0_0_0/var(--far-share,0.5))_75%)] md:portrait:[--far-share:1]",
			/** The rays of light. */
			shapes: [
				{ left: "calc(14vw - max(6vw, min(9.5svh, 12vw)))", top: "-34svh", width: "max(12vw, min(19svh, 24vw))", height: "185svh", tint: LIGHT_TINTS.WHITE, strength: 0.95, blur: 2.6, transform: "rotate(-18deg)", pivot: "50% 0", falloff: [[24, 1], [74, 0]] },
				{ left: "calc(14vw - max(9vw, min(14.5svh, 18vw)))", top: "-34svh", width: "max(18vw, min(29svh, 36vw))", height: "185svh", tint: LIGHT_TINTS.WHITE, strength: 0.95, blur: 3.5, transform: "rotate(-42deg)", pivot: "50% 0", falloff: [[24, 1], [74, 0]] },
				{ left: "calc(14vw - max(5vw, min(8svh, 10vw)))", top: "-34svh", width: "max(10vw, min(16svh, 20vw))", height: "185svh", tint: LIGHT_TINTS.WHITE, strength: 0.65, blur: 2.5, transform: "rotate(-66deg)", pivot: "50% 0", falloff: [[24, 1], [74, 0]] },
			],
		},
		{
			/**
			 * Shade would cost muted text its contrast, so it is nearly gone where the list's columns start.
			 * On a phone it is weaker and ends above the heading's paragraph.
			 */
			className: "max-md:-left-[28vw] portrait:[--blur-share:0.5] [mask-image:linear-gradient(transparent,rgb(0_0_0/0.6)_10svh,rgb(0_0_0/0.6)_22svh,transparent_37svh)] md:[mask-image:linear-gradient(transparent,rgb(0_0_0/0.45)_11svh,#000_20svh,#000_50svh,transparent_84svh),linear-gradient(to_right,#000_26%,rgb(0_0_0/0.18)_45%)]",
			/** The rays of shade. */
			shapes: [
				{ left: "calc(14vw - max(8vw, min(13svh, 16vw)))", top: "-34svh", width: "max(16vw, min(26svh, 32vw))", height: "185svh", tint: LIGHT_TINTS.SLATE, strength: 0.28, blur: 3.5, transform: "rotate(-6deg)", pivot: "50% 0", falloff: [[24, 1], [74, 0]], isWideOnly: true },
				{ left: "calc(14vw - max(5vw, min(8svh, 10vw)))", top: "-34svh", width: "max(10vw, min(16svh, 20vw))", height: "185svh", tint: LIGHT_TINTS.SLATE, strength: 0.3, blur: 2.4, transform: "rotate(-30deg)", pivot: "50% 0", falloff: [[24, 1], [74, 0]] },
				{ left: "calc(14vw - max(6vw, min(9.5svh, 12vw)))", top: "-34svh", width: "max(12vw, min(19svh, 24vw))", height: "185svh", tint: LIGHT_TINTS.SLATE, strength: 0.18, blur: 2.8, transform: "rotate(-55deg)", pivot: "50% 0", falloff: [[24, 1], [74, 0]], isWideOnly: true },
			],
		},
	],

	/**
	 * A pool of light behind the tape measure and a faint shade in the far corner. The pool is placed
	 * from the section's foot, where the tape measure stands in every layout. On a phone it is smaller
	 * and further left, so it stays on the screen. Both end inside their own boxes, so the mask cuts
	 * neither off flat.
	 */
	pool: [
		{
			/** Fades at both ends of the section. */
			className: "[mask-image:linear-gradient(transparent,#000_12%,#000_90%,transparent)]",
			/** The pool, then the corner's shade. */
			shapes: [
				{ left: "calc(min(70vw, 90vw - 7rem) - max(30vw, min(12rem, 37vw)))", top: "calc(100% - min(44svh, 40vw + 6rem, 90vw - 9.25rem) - min(29svh, 20vw + 4.5rem))", width: "max(60vw, min(24rem, 74vw))", height: "min(58svh, 40vw + 9rem)", tint: LIGHT_TINTS.WHITE, strength: 0.85, falloff: [[45, 0.8], [72, 0.4], [100, 0]], isEllipse: true },
				{ left: "70vw", top: "calc(90% - min(45svh, 40vw))", width: "60vw", height: "min(45svh, 40vw)", tint: LIGHT_TINTS.SLATE, strength: 0.22, falloff: [[50, 0.6], [100, 0]], isEllipse: true },
			],
		},
	],

	/**
	 * One slanted pane of light in the right half, behind the socket set, with the shadow of its
	 * frame. The upright bar is left out on a phone, where it would cross the heading.
	 */
	window: [
		{
			/** Fades at both ends of the section. */
			className: "[mask-image:linear-gradient(transparent,#000_14%,#000_88%,transparent)]",
			/** The pane, then the upright and level bars of its frame. */
			shapes: [
				{ left: "min(50vw + 16svh, 60vw)", top: "-6svh", width: "max(38vw, 16rem)", height: "100svh", tint: LIGHT_TINTS.WHITE, strength: 0.8, blur: 1.6, transform: "skewX(-22deg)", falloff: [[70, 0.7], [100, 0]] },
				{ left: "calc(min(50vw + 16svh, 60vw) + max(17.9vw, 7.5rem))", top: "-6svh", width: "max(1.15vw, 0.5rem)", height: "100svh", tint: LIGHT_TINTS.SLATE, strength: 0.42, blur: 1.4, transform: "skewX(-22deg)", isWideOnly: true },
				// Each shape skews about its own middle, so the level bar is moved to stay inside the pane.
				{ left: "calc(min(50vw + 16svh, 60vw) - 2.2svh)", top: "48svh", width: "max(38vw, 16rem)", height: "3svh", tint: LIGHT_TINTS.SLATE, strength: 0.4, blur: 1.4, transform: "skewX(-22deg)" },
			],
		},
	],
} as const satisfies Record<LightName, readonly LightLayer[]>;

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

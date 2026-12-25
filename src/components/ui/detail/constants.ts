import type { ToolRenderId } from "@/lib/renders/types";
import type { PicturePlaces, PictureSpot } from "./types";

/**
 * The placeholder of an opened thing while it loads.
 */
export const DETAIL_SKELETON = {
	/** Widths of the bars under the title over a strip of days (in pixels). */
	SPECIFICATION_WIDTHS: [76, 98, 90],

	/** Days in the empty strip. */
	DAY_COUNT: 7,

	/** Widths of the values in each half of the facts (in pixels). */
	FACT_WIDTHS: [134, 48, 116, 184],

	/** Widths of the bars under the title over a form (in pixels). */
	FORM_SPECIFICATION_WIDTHS: [104, 111],

	/** Listed tools under the setting of a person. */
	ENTRY_COUNT: 4,
} as const;

/**
 * How wide the letters of a title are at most, in em of its size. Each class has the width of its widest
 * letter, rounded up. The numbers belong to the font of the titles with its letter spacing of -0.045em, and
 * another font or spacing needs new ones.
 */
export const TITLE_LETTERS = {
	/** Classes of letters of one width, from the narrowest to the widest. */
	CLASSES: [
		// The narrowest letters and signs.
		{ letters: "ijlI.,'’", width: 0.21 },
		// Letters and signs a little wider than those.
		{ letters: "frtJ1-/", width: 0.35 },
		// The other small letters, without m and w.
		{ letters: "abcdeghknopqsuvxyz", width: 0.55 },
		// Both cases of m.
		{ letters: "mM", width: 0.84 },
		// The widest letter.
		{ letters: "W", width: 0.95 },
	],

	/** The width of everything else: w, the other capitals, the other digits and any other sign. */
	OTHER_WIDTH: 0.73,
} as const;

/**
 * What holds for the picture of an opened tool, whatever its shape.
 */
export const PICTURE = {
	/** How wide a picture is drawn, roughly, which picks the file to load. */
	SIZES: "(min-width: 64rem) 37rem, 24rem",

	/** The lowest a picture reaches in each place, from the top of the pane (in pixels). */
	LOWEST: {
		/** Behind the header of a wide pane, where the title of the next section begins. */
		HEADER: 306,

		/** Behind the header of a narrow pane. */
		NARROW_HEADER: 306,

		/** Beside a form. */
		BESIDE_FORM: 700,
	},

	/**
	 * Width of the opened pane in a 1440px window (in pixels). A picture beside a form has its full width
	 * there, so how far it runs past the right edge and how fast it shrinks follow from it.
	 */
	FULL_SIZE_PANE: 824,

	/** Padding above the content of a narrow pane (in pixels), where a header starts. */
	NARROW_PANE_TOP: 12,
} as const;

/**
 * Where the picture of each tool stands, by the id of its render, in pixels from the edges of the pane.
 * A picture of another shape needs a change here and in the catalog of renders only.
 *
 * The numbers place the file, and a file keeps clear space around its tool: the drill 14 percent at its
 * left and top, the tape measure 5 percent at the sides and 10 above and below, the others 3 percent. So a
 * file can run well past an edge while its tool stays nearly whole.
 */
export const PICTURE_PLACES = {
	/** The cordless drill. */
	drill: {
		header: { least: 274, width: 425, top: -77, right: -27 },
		narrowHeader: { least: 119, width: 276, top: 57, right: -5 },
		besideForm: { least: 277, width: 714, top: 40 },
	},

	/** The orbital sander. */
	sander: {
		header: { least: 318, width: 438, top: 14, right: 0 },
		narrowHeader: { least: 131, width: 255, top: 139, right: 3 },
		besideForm: { least: 384, width: 560, top: 200 },
	},

	/** The socket set, which is too wide to stand beside the text of a narrow pane. */
	"socket-set": {
		header: { least: 322, width: 500, top: 30, right: 2 },
		narrowHeader: null,
		besideForm: { least: 388, width: 436, top: 240 },
	},

	/** The tape measure. */
	"tape-measure": {
		header: { least: 312, width: 372, top: -67, right: -12 },
		narrowHeader: { least: 180, width: 214, top: 92, right: -5 },
		besideForm: { least: 372, width: 540, top: 144 },
	},

	/** The work torch. */
	torch: {
		header: { least: 321, width: 382, top: -38, right: -11 },
		narrowHeader: { least: 143, width: 246, top: 84, right: 1 },
		besideForm: { least: 384, width: 556, top: 134 },
	},
} as const satisfies Record<ToolRenderId, PicturePlaces>;

/**
 * The dashed circle that stands where the picture of a tool that is not listed yet will be.
 */
export const EMPTY_PICTURE = {
	/** Width and height of the circle (in pixels). */
	SIZE: 480,

	/** Its place beside a form. */
	SPOT: { least: 428, width: 480, top: 176 } satisfies PictureSpot,
} as const;

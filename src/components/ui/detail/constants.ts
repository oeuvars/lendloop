import type { ToolRenderId } from "@/lib/renders/types";
import type { PicturePlaces, PictureSpot } from "./types";

/**
 * The placeholder of an opened thing while it loads.
 */
export const DETAIL_SKELETON = {
	/** Widths of the bars under the title over a strip of days (in pixels). */
	SPECIFICATION_WIDTHS: [82, 106, 97],

	/** Days in the empty strip. */
	DAY_COUNT: 7,

	/** Widths of the values in each half of the facts (in pixels). */
	FACT_WIDTHS: [134, 48, 116, 184],

	/** Widths of the bars under the title over a form (in pixels). */
	FORM_SPECIFICATION_WIDTHS: [112, 120],

	/** Listed tools under the setting of a person. */
	ENTRY_COUNT: 4,
} as const;

/**
 * How wide the letters of a title are at most, in em of its size. Each class has the width of its widest
 * letter, rounded up, measured in Matter SQ and in the face that stands in for it, at the size each is drawn,
 * and the wider of the two counts. The numbers belong to these faces at the weight of titles with the letter
 * spacing of -0.035em, and another face, weight or spacing needs new ones.
 */
export const TITLE_LETTERS = {
	/** Classes of letters of one width, from the narrowest to the widest. */
	CLASSES: [
		// The space, and the one that no line ends at.
		{ letters: " \u00a0", width: 0.25 },
		// The narrowest letters and a sign.
		{ letters: "ijlI'", width: 0.22 },
		// Letters and signs a little wider than those.
		{ letters: "frt1.,’", width: 0.37 },
		// The other small letters, without m and w, and two signs.
		{ letters: "abcdeghknopqsuvxyz-/", width: 0.57 },
		// The wide m, small and capital.
		{ letters: "mM", width: 0.88 },
		// The widest letter.
		{ letters: "W", width: 1.03 },
	],

	/** The width of everything else: w, the other capitals, the other digits and any other sign. */
	OTHER_WIDTH: 0.75,
} as const;

/**
 * What holds for the picture of an opened tool, whatever its shape.
 */
export const PICTURE = {
	/** How wide a picture is drawn, roughly, which picks the file to load. */
	SIZES: "(min-width: 64rem) 37rem, 24rem",

	/** The lowest a picture reaches in each place, from the top of the pane (in pixels). */
	LOWEST: {
		/**
		 * Behind the header of a wide pane, the foot of the tool. The title of the next section begins 10px under
		 * it. The clear space of the file may reach below it.
		 */
		HEADER: 296,

		/** Behind the header of a narrow pane. */
		NARROW_HEADER: 306,

		/** Beside a form. */
		BESIDE_FORM: 700,
	},

	/**
	 * Width of the opened pane in a 1440px window (in pixels). A picture beside a form has the width of its
	 * row there. A smaller pane draws it smaller by the room the form leaves, and a wider one draws it larger.
	 */
	FULL_SIZE_PANE: 824,

	/** How a picture beside a form uses a pane wider than `FULL_SIZE_PANE`. */
	WIDE_PANE: {
		/** The share of the extra width that goes to the picture. The rest is space, half on each side of it. */
		GROWTH: 0.35,

		/** The widest it grows to (in pixels). A row that is wider keeps its own width. */
		WIDEST: 720,
	},

	/** Where the form of a wide pane ends, from the left edge of the pane (in pixels). */
	FORM_END: 380,

	/**
	 * Padding of a wide pane (in pixels). Its header and its form start inside it, and the tool behind a header
	 * ends at it on the right.
	 */
	WIDE_PANE_PADDING: 40,

	/** Padding above the content of a narrow pane (in pixels), where a header starts. */
	NARROW_PANE_TOP: 12,
} as const;

/**
 * Where the picture of each tool stands, by the id of its render, in pixels from the edges of the pane.
 * A picture of another shape needs a change here and in the catalog of renders only.
 *
 * In `header` the tool itself is placed. It ends at the right edge of the content, and `top` is where it
 * begins. `least` and `width` are those of the file, which keeps clear space around the tool. `narrowHeader`
 * and `besideForm` place the file, so it can run well past an edge there while the tool stays nearly whole.
 * The catalog of renders lists the clear space.
 */
export const PICTURE_PLACES = {
	/** The cordless drill. */
	drill: {
		header: { least: 274, width: 369, top: 20 },
		narrowHeader: { least: 119, width: 276, top: 57, right: -5 },
		besideForm: { least: 277, width: 714, top: 40 },
	},

	/** The orbital sander. */
	sander: {
		header: { least: 318, width: 438, top: 23 },
		narrowHeader: { least: 147, width: 240, top: 157, right: 3 },
		besideForm: { least: 384, width: 560, top: 200 },
	},

	/** The socket set, which is too wide to stand beside the text of a narrow pane. */
	"socket-set": {
		header: { least: 324, width: 500, top: 36 },
		narrowHeader: null,
		besideForm: { least: 388, width: 436, top: 240 },
	},

	/** The tape measure. */
	"tape-measure": {
		header: { least: 323, width: 350, top: 20 },
		narrowHeader: { least: 180, width: 214, top: 92, right: -5 },
		besideForm: { least: 372, width: 540, top: 144 },
	},

	/** The work torch. */
	torch: {
		header: { least: 331, width: 326, top: 20 },
		narrowHeader: { least: 143, width: 246, top: 84, right: 1 },
		besideForm: { least: 384, width: 556, top: 134 },
	},

	/** The wheelbarrow. */
	wheelbarrow: {
		header: { least: 326, width: 489, top: 47 },
		narrowHeader: { least: 132, width: 255, top: 165, right: 3 },
		besideForm: { least: 360, width: 404, top: 269 },
	},

	/** The trolley jack. */
	"trolley-jack": {
		header: { least: 323, width: 480, top: 20 },
		narrowHeader: { least: 132, width: 255, top: 148, right: 3 },
		besideForm: { least: 360, width: 404, top: 255 },
	},

	/** The cool box. */
	"cool-box": {
		header: { least: 323, width: 420, top: 31 },
		narrowHeader: { least: 147, width: 240, top: 146, right: 3 },
		besideForm: { least: 360, width: 404, top: 245 },
	},

	/** The preserving pan. */
	"preserving-pan": {
		header: { least: 295, width: 395, top: 20 },
		narrowHeader: { least: 135, width: 270, top: 105, right: -15 },
		besideForm: { least: 328, width: 478, top: 202 },
	},

	/** The stepladder. */
	stepladder: {
		header: { least: 296, width: 293, top: 20 },
		narrowHeader: { least: 176, width: 228, top: 78, right: -14 },
		besideForm: { least: 320, width: 490, top: 135 },
	},

	/** The extension ladder. */
	"extension-ladder": {
		header: { least: 322, width: 436, top: 20 },
		narrowHeader: { least: 132, width: 255, top: 134, right: 3 },
		besideForm: { least: 360, width: 404, top: 244 },
	},

	/** The roof ladder. */
	"roof-ladder": {
		header: { least: 347, width: 471, top: 20 },
		narrowHeader: { least: 132, width: 255, top: 142, right: 3 },
		besideForm: { least: 360, width: 404, top: 250 },
	},

	/** The car ramps. */
	"car-ramps": {
		header: { least: 323, width: 435, top: 27 },
		narrowHeader: { least: 142, width: 245, top: 146, right: 3 },
		besideForm: { least: 360, width: 404, top: 249 },
	},

	/** The two-person tent. */
	tent: {
		header: { least: 356, width: 476, top: 52 },
		narrowHeader: { least: 147, width: 240, top: 177, right: 3 },
		besideForm: { least: 360, width: 404, top: 271 },
	},

	/** The watering can. */
	"watering-can": {
		header: { least: 321, width: 489, top: 20 },
		narrowHeader: { least: 142, width: 245, top: 159, right: 3 },
		besideForm: { least: 360, width: 404, top: 259 },
	},

	/** The jigsaw. */
	jigsaw: {
		header: { least: 322, width: 348, top: 20 },
		narrowHeader: { least: 122, width: 240, top: 101, right: 3 },
		besideForm: { least: 360, width: 404, top: 209 },
	},

	/** The circular saw. */
	"circular-saw": {
		header: { least: 322, width: 429, top: 28 },
		narrowHeader: { least: 120, width: 250, top: 138, right: 3 },
		besideForm: { least: 360, width: 404, top: 246 },
	},

	/** The hedge trimmer. */
	"hedge-trimmer": {
		header: { least: 337, width: 439, top: 20 },
		narrowHeader: { least: 118, width: 260, top: 126, right: 3 },
		besideForm: { least: 360, width: 404, top: 241 },
	},

	/** The pressure washer. */
	"pressure-washer": {
		header: { least: 322, width: 338, top: 20 },
		narrowHeader: { least: 122, width: 245, top: 92, right: 3 },
		besideForm: { least: 360, width: 404, top: 205 },
	},

	/** The carpet cleaner. */
	"carpet-cleaner": {
		header: { least: 322, width: 314, top: 20 },
		narrowHeader: { least: 126, width: 235, top: 85, right: 3 },
		besideForm: { least: 360, width: 404, top: 191 },
	},

	/** The stand mixer. */
	"stand-mixer": {
		header: { least: 370, width: 398, top: 24 },
		narrowHeader: { least: 126, width: 235, top: 134, right: 3 },
		besideForm: { least: 360, width: 404, top: 234 },
	},

	/** The pasta machine. */
	"pasta-machine": {
		header: { least: 322, width: 352, top: 20 },
		narrowHeader: { least: 154, width: 211, top: 128, right: 3 },
		besideForm: { least: 360, width: 404, top: 211 },
	},

	/** The camp stove. */
	"camp-stove": {
		header: { least: 356, width: 418, top: 61 },
		narrowHeader: { least: 120, width: 250, top: 155, right: 3 },
		besideForm: { least: 360, width: 404, top: 259 },
	},

	/** The claw hammer. */
	"claw-hammer": {
		header: { least: 322, width: 428, top: 48 },
		narrowHeader: { least: 122, width: 245, top: 154, right: 3 },
		besideForm: { least: 360, width: 404, top: 256 },
	},

	/** The hand plane. */
	"hand-plane": {
		header: { least: 322, width: 420, top: 27 },
		narrowHeader: { least: 118, width: 255, top: 131, right: 3 },
		besideForm: { least: 360, width: 404, top: 242 },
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

/**
 * Where a lender's photo stands in the opened pane (in pixels). Unlike a render it has a ground of its
 * own, so it stands whole on the sheet and never runs past an edge.
 */
export const PHOTO_PLACES = {
	/**
	 * Behind the header of a pane from 40rem to under 69rem, which a laptop has. It is kept this small so
	 * that the buttons that answer a request stay in view there.
	 */
	HEADER: {
		/** From the top of the pane. */
		TOP: 40,

		/** From the right edge of the pane, on the line where the content ends. */
		RIGHT: 40,

		/** The widest it is drawn. */
		WIDEST: 392,

		/**
		 * The highest it is drawn. A photo has hard edges and needs more air than a cutout, so its foot
		 * ends at 282 at the lowest, which leaves the 24 under it that a phone has under its picture.
		 */
		TALLEST: 242,

		/** The closest it comes to the left edge: the text column starts at 40, is 320 wide and keeps 32. */
		LEAST_LEFT: 392,
	},

	/**
	 * Behind the header of a pane of 69rem or more, which has room for a larger photo. The window is 1720
	 * wide then, and a screen that has one is high enough to keep those buttons in view under it. `TOP`
	 * and `RIGHT` of `HEADER` hold there too.
	 */
	ROOMY_HEADER: {
		/** The widest it is drawn. From 69rem on, that stays clear of the text. */
		WIDEST: 480,

		/** The highest it is drawn. */
		TALLEST: 320,

		/** The header ends at least this far under the photo, so that what follows keeps off it. */
		SPACE_UNDER: 24,

		/** The least height of the header, which `min-h-66.5` gives a smaller pane. */
		LEAST_HEIGHT: 266,
	},

	/** Under the text of a narrow pane, where it is as wide as the text at most. */
	NARROW_HEADER: {
		/** The highest it is drawn. */
		TALLEST: 320,
	},

	/** Beside the form of a wide pane, its top level with the first label of the form. */
	BESIDE_FORM: {
		/** From the left edge of the content: the 340 of the form's column and 48 after it. */
		LEAST_LEFT: 388,

		/** The widest it is drawn. */
		WIDEST: 560,

		/** The highest it is drawn. */
		TALLEST: 560,
	},
} as const;

/**
 * Words for the photo of an opened tool.
 */
export const PHOTO_TEXT = {
	/** Read in place of the picture, where `{name}` stands for the name of the tool. */
	ALTERNATIVE: "Picture of {name}",
} as const;

import type { ToolCategory } from "../../../../shared/types";

/**
 * The category drawings, which stand in for a tool that has no picture.
 */
export const CATEGORY_GLYPH = {
	/** Width and height of the drawing grid. */
	GRID: 24,

	/** Default rendered size (in pixels). */
	SIZE: 22,

	/** Stroke width in grid units. */
	STROKE_WIDTH: 1.5,

	/** One path per category. */
	PATHS: {
		/** A drill. */
		"power-tools":
			"M3 5.5h12v6H3zM15 7h3v3h-3M18 8.5h3.5M6.8 11.5l-1 6M11.2 11.5l-1 6M3.5 17.5h8.5V21H3.5z",
		/** A hammer. */
		"hand-tools": "M4.5 4h10.2c2.6 0 4.3 1.5 4.8 4h-4.7v2H4.5zM8.3 10h3.6v11H8.3z",
		/** A spade. */
		garden: "M9 3h6M12 3v9M7.5 12h9v4c0 2.6-1.9 4.4-4.5 5.2-2.6-.8-4.5-2.6-4.5-5.2z",
		/** A pot. */
		kitchen: "M4.5 10h15v7.5a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5zM2.5 10h19M12 10V6.5M9.5 6.5h5",
		/** A tent. */
		camping: "M12 4.5 2.5 19.5h19zM7.8 19.5l4.2-8 4.2 8",
		/** A bucket. */
		cleaning: "M4.5 9.5h15L17.8 20.5H6.2zM4.5 9.5C5 6.3 8 4 12 4s7 2.3 7.5 5.5",
		/** A car. */
		automotive:
			"M4.6 16.5H2.5v-4.3l2.7-1.2 2.6-4.5h7.6l2.9 4.5 3.2 1.2v4.3h-2.1M9.4 16.5h5.2M5.2 11h13.1M4.7 16.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0zM14.7 16.5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0z",
		/** A box. */
		other: "M12 3.5 4 7.5v9l8 4 8-4v-9zM4 7.5l8 4 8-4M12 11.5v9",
	} satisfies Record<ToolCategory, string>,
} as const;

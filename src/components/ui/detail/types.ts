import type { CSSProperties } from "react";

/** Where a picture stands, in pixels from the edges of its pane. */
export interface PictureSpot {
	/** The closest it comes to the left edge. */
	least: number;
	/** How wide it is drawn when nothing limits it. */
	width: number;
	/** From the top of the pane. Negative above it. */
	top: number;
}

/** A place behind the header of a narrow pane, where a picture hangs from the right edge and shrinks with the pane. */
export interface NarrowHeaderSpot extends PictureSpot {
	/** Its distance to the right edge. Negative beyond the edge. */
	right: number;
}

/** The places of one tool's picture. */
export interface PicturePlaces {
	/**
	 * Behind the header of a wide pane, where the tool ends at the right edge of the content. `top` is that
	 * of the tool itself, while `least` and `width` are those of the file.
	 */
	header: PictureSpot;
	/**
	 * Behind the header of a narrow pane, where `top` is that of the picture at full width. Its foot stays
	 * there as the picture shrinks. Null for a picture that stands in the flow under the text.
	 */
	narrowHeader: NarrowHeaderSpot | null;
	/** Beside the form of a wide pane, measured from the corner of the header, which lies 40px inside the pane. */
	besideForm: PictureSpot;
}

/** The CSS variables that place a picture. */
export type PictureVariables = CSSProperties & Record<`--picture-${string}`, string>;

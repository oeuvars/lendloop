import type { PublicTool, ToolCategory } from "../../../shared/types";

/** The listed tools of one category. */
export interface CategoryGroup {
	category: ToolCategory;
	name: string;
	/** Element id the opening's list links to. */
	anchorId: string;
	tools: PublicTool[];
	freeCount: number;
}

/** The daylight a section can have on its ground. */
export type LightName = "slant" | "rays" | "pool" | "window";

/** One soft shape of light or shade. Places and sizes are CSS lengths. */
export interface LightShape {
	left: string;
	top: string;
	width: string;
	height: string;
	/** Red, green and blue, separated by spaces. */
	tint: string;
	/** Opacity where it is strongest, from 0 to 1. */
	strength: number;
	/** Blur radius in `vw` on a wide screen. */
	blur?: number;
	/** A CSS turn or skew. */
	transform?: string;
	/** The point the transform holds still, when it is not the middle. */
	pivot?: string;
	/**
	 * Points down the height, or out from the middle of an ellipse, in percent, each with the share of
	 * the strength left there.
	 */
	falloff?: readonly (readonly [at: number, share: number])[];
	/** An ellipse, where the shape is otherwise a rectangle. */
	isEllipse?: boolean;
	/** Left out on a phone. */
	isWideOnly?: boolean;
}

/** Shapes of a light that fade together. */
export interface LightLayer {
	/**
	 * Classes that mask the layer, and fit it to a screen: where it sits, and in `--blur-share` how
	 * much of each shape's blur it keeps.
	 */
	className: string;
	shapes: readonly LightShape[];
}

/** A studio render served at prepared sizes. `width` and `height` are those of the largest file. */
export interface RenderSource {
	src: string;
	srcSet?: string;
	width: number;
	height: number;
}

/** The part of `navigator` that reports a visitor's wish to save data. */
export interface DataSaverNavigator extends Navigator {
	connection?: { saveData?: boolean };
}

/** Where a trimmed frame sits inside the full frame, as fractions of the full frame. */
export interface FrameBox {
	x: number;
	y: number;
	width: number;
	height: number;
}

/** `turn.json`, written by `art/publish.py`: one box per frame, in frame order. */
export interface TurnManifest {
	frames: FrameBox[];
}

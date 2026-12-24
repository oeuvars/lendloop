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

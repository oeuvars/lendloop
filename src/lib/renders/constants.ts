import type { ToolRenderId } from "./types";

/**
 * The tool pictures in `public`, one folder per tool and one file per width.
 */
export const TOOL_RENDERS = {
	/** Address of the folder that holds the folders of the tools. */
	PATH: "/renders",

	/** Name of a picture's file, where `{width}` stands for the width of the picture in pixels. */
	FILE_NAME: "still-{width}.webp",

	/** Widths every tool has for discs and lists (in pixels). */
	THUMBNAIL_WIDTHS: [56, 112, 224],

	/**
	 * The tools that have a picture, by the name a listing carries. `middleWidth` is the file served
	 * where `srcSet` is not read, `width` and `height` are the largest file.
	 */
	TOOLS: [
		{ name: "Cordless drill", id: "drill", middleWidth: 1000, width: 2000, height: 1800 },
		{ name: "Orbital sander", id: "sander", middleWidth: 700, width: 1400, height: 865 },
		{ name: "Socket set", id: "socket-set", middleWidth: 1100, width: 2200, height: 916 },
		{ name: "Tape measure", id: "tape-measure", middleWidth: 800, width: 1700, height: 1700 },
		{ name: "Work torch", id: "torch", middleWidth: 800, width: 1600, height: 1440 },
	] satisfies readonly {
		name: string;
		id: ToolRenderId;
		middleWidth: number;
		width: number;
		height: number;
	}[],
} as const;

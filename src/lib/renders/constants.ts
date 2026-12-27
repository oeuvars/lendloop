import type { ToolCategory } from "../../../shared/types";
import type { ClearSpace, ToolRenderId } from "./types";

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
		{ name: "Wheelbarrow", id: "wheelbarrow", middleWidth: 800, width: 1600, height: 880 },
		{ name: "Trolley jack", id: "trolley-jack", middleWidth: 800, width: 1600, height: 990 },
		{ name: "Cool box", id: "cool-box", middleWidth: 800, width: 1600, height: 1066 },
		{ name: "Preserving pan", id: "preserving-pan", middleWidth: 700, width: 1400, height: 1040 },
		{ name: "Stepladder", id: "stepladder", middleWidth: 800, width: 1600, height: 1600 },
		{ name: "Extension ladder", id: "extension-ladder", middleWidth: 800, width: 1600, height: 1076 },
		{ name: "Roof ladder", id: "roof-ladder", middleWidth: 800, width: 1600, height: 1026 },
		{ name: "Car ramps", id: "car-ramps", middleWidth: 800, width: 1600, height: 1040 },
		{ name: "Two-person tent", id: "tent", middleWidth: 800, width: 1600, height: 860 },
		{ name: "Watering can", id: "watering-can", middleWidth: 800, width: 1600, height: 960 },
		{ name: "Jigsaw", id: "jigsaw", middleWidth: 800, width: 1600, height: 1354 },
		{ name: "Circular saw", id: "circular-saw", middleWidth: 800, width: 1600, height: 1064 },
		{ name: "Hedge trimmer", id: "hedge-trimmer", middleWidth: 800, width: 1600, height: 1098 },
		{ name: "Pressure washer", id: "pressure-washer", middleWidth: 728, width: 1456, height: 1260 },
		{ name: "Carpet cleaner", id: "carpet-cleaner", middleWidth: 800, width: 1600, height: 1496 },
		{ name: "Stand mixer", id: "stand-mixer", middleWidth: 800, width: 1600, height: 1160 },
		{ name: "Pasta machine", id: "pasta-machine", middleWidth: 800, width: 1600, height: 1340 },
		{ name: "Camp stove", id: "camp-stove", middleWidth: 800, width: 1600, height: 957 },
		{ name: "Claw hammer", id: "claw-hammer", middleWidth: 800, width: 1600, height: 983 },
		{ name: "Hand plane", id: "hand-plane", middleWidth: 800, width: 1600, height: 1090 },
	] satisfies readonly {
		name: string;
		id: ToolRenderId;
		middleWidth: number;
		width: number;
		height: number;
	}[],

	/** The tool whose picture stands for a whole category, by the name a listing carries. */
	CATEGORY_STAND_INS: {
		"power-tools": "Jigsaw",
		"hand-tools": "Claw hammer",
		garden: "Wheelbarrow",
		kitchen: "Pasta machine",
		camping: "Two-person tent",
		cleaning: "Pressure washer",
		automotive: "Car ramps",
		other: "Extension ladder",
	} satisfies Record<ToolCategory, string>,

	/**
	 * How far each tool stands from the top, the right and the bottom edge of the largest file of its picture,
	 * in pixels of that file, up to the first row or column that holds a pixel with more than 40 of 255 in its
	 * alpha channel.
	 */
	CLEAR_SPACE: {
		drill: { top: 252, right: 90, bottom: 54 },
		sander: { top: 28, right: 42, bottom: 28 },
		"socket-set": { top: 28, right: 66, bottom: 28 },
		"tape-measure": { top: 178, right: 93, bottom: 184 },
		torch: { top: 43, right: 48, bottom: 43 },
		wheelbarrow: { top: 37, right: 48, bottom: 38 },
		"trolley-jack": { top: 35, right: 48, bottom: 35 },
		"cool-box": { top: 35, right: 48, bottom: 36 },
		"preserving-pan": { top: 31, right: 157, bottom: 31 },
		stepladder: { top: 48, right: 209, bottom: 48 },
		"extension-ladder": { top: 32, right: 48, bottom: 32 },
		"roof-ladder": { top: 45, right: 48, bottom: 45 },
		"car-ramps": { top: 31, right: 48, bottom: 31 },
		tent: { top: 25, right: 49, bottom: 25 },
		"watering-can": { top: 29, right: 48, bottom: 29 },
		jigsaw: { top: 43, right: 48, bottom: 44 },
		"circular-saw": { top: 33, right: 48, bottom: 33 },
		"hedge-trimmer": { top: 46, right: 48, bottom: 48 },
		"pressure-washer": { top: 37, right: 49, bottom: 37 },
		"carpet-cleaner": { top: 45, right: 48, bottom: 45 },
		"stand-mixer": { top: 34, right: 50, bottom: 34 },
		"pasta-machine": { top: 44, right: 48, bottom: 44 },
		"camp-stove": { top: 29, right: 48, bottom: 29 },
		"claw-hammer": { top: 29, right: 48, bottom: 29 },
		"hand-plane": { top: 33, right: 48, bottom: 33 },
	} satisfies Record<ToolRenderId, ClearSpace>,
} as const;

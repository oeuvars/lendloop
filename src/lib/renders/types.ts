/** A tool that has a studio picture. The name is also its folder under `public/renders`. */
export type ToolRenderId =
	| "drill"
	| "sander"
	| "socket-set"
	| "tape-measure"
	| "torch"
	| "wheelbarrow"
	| "trolley-jack"
	| "cool-box"
	| "preserving-pan"
	| "stepladder"
	| "extension-ladder"
	| "roof-ladder"
	| "car-ramps"
	| "tent"
	| "watering-can"
	| "jigsaw"
	| "circular-saw"
	| "hedge-trimmer"
	| "pressure-washer"
	| "carpet-cleaner"
	| "stand-mixer"
	| "pasta-machine"
	| "camp-stove"
	| "claw-hammer"
	| "hand-plane";

/** A studio picture of a tool at prepared widths. `width` and `height` are those of the largest file. */
export interface ToolRender {
	id: ToolRenderId;
	src: string;
	srcSet: string;
	width: number;
	height: number;
}

import type { IUniform, Vector2, Vector3 } from "three";

/** How a meadow answers its scroll progress. */
export type MeadowMood = "departing" | "returning";

/** What a meadow needs to start drawing. */
export interface MeadowOptions {
	canvas: HTMLCanvasElement;
	mood: MeadowMood;
	/** Draws a single still frame per change when true. */
	isStill: boolean;
}

/** Uniforms shared by every plant, so wind and touch move them as one field. */
export interface FieldUniforms {
	[name: string]: IUniform;
	time: IUniform<number>;
	windStrength: IUniform<number>;
	gust: IUniform<number>;
	windDirection: IUniform<Vector2>;
	growth: IUniform<number>;
	shed: IUniform<number>;
	travel: IUniform<number>;
	spread: IUniform<number>;
	aspect: IUniform<number>;
	/** Pointer in clip space, with its fading strength in z. */
	touch: IUniform<Vector3>;
	sunDirection: IUniform<Vector3>;
	hazeColor: IUniform<Vector3>;
}

/** One stem rooted in the ground, with the flower at its end. */
export interface Stalk {
	root: [x: number, y: number, z: number];
	height: number;
	/** Resting lean of the stalk, as a share of its height. */
	lean: [x: number, z: number];
	/** Direction the flower points. */
	facing: [x: number, y: number, z: number];
	scale: number;
	/** How far the flower opens, from 0 for a closed bud to 1 for a wide cup. */
	openness: number;
	seed: number;
}

/** One broad leaf rising from the ground. */
export interface Leaf {
	root: [x: number, y: number, z: number];
	length: number;
	width: number;
	/** Compass direction the leaf arches towards (in radians). */
	heading: number;
	/** How far the leaf arches over, as a share of its length. */
	arch: number;
	seed: number;
}

/** Everything that is planted by position. */
export interface PlantingPlan {
	/** Tulips close enough to need full detail, closed buds included. */
	near: Stalk[];
	/** Small tulips in the haze. */
	far: Stalk[];
	leaves: Leaf[];
}

/** One blade of grass. */
export interface Blade {
	root: [x: number, y: number, z: number];
	height: number;
	width: number;
	/** Direction the blade bends towards (in radians). */
	heading: number;
	seed: number;
}

/** What a bed needs to start drawing. */
export interface BedOptions {
	canvas: HTMLCanvasElement;
	/** Draws fully grown tulips once when true. */
	isStill: boolean;
}

/** One planting spot, measured from the top left of the canvas in CSS pixels. */
export interface BedSlot {
	x: number;
	/** Where the stem meets the ground. */
	y: number;
	isInBloom: boolean;
}

/** Where the tulips of a bed stand. */
export interface BedLayout extends SurfaceSize {
	/** Space between two neighbouring tulips (in CSS pixels). */
	spacing: number;
	slots: BedSlot[];
}

/** Size of the drawing surface in CSS pixels. */
export interface SurfaceSize {
	width: number;
	height: number;
}

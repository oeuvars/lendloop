/**
 * How the page learns that a visitor prefers less motion.
 */
export const MOTION_PREFERENCE = {
	/** Media query that matches when less motion is preferred. */
	QUERY: "(prefers-reduced-motion: reduce)",
} as const;

/**
 * Drawing of the petal-shaped sign-in button, foot on the left and tip on the right.
 */
export const PETAL_BUTTON = {
	/** Drawing area of the petal. */
	VIEW_BOX: "0 0 344 96",
	/** Edge of the petal. */
	OUTLINE:
		"M6 58C4 44 22 24 62 13C112 0 184 2 236 14C282 24 316 34 338 27C330 47 300 66 254 78C206 90 128 92 74 84C32 78 8 70 6 58Z",
	/** How far each vein bends away from the middle of the petal. */
	VEINS: [-4, -3, -2, -1, 0, 1, 2, 3, 4],
	/** Colours along the petal, from foot to tip, with their positions. */
	BODY: [
		["#eee6ae", 0],
		["#fbd3da", 0.1],
		["#f9a9c6", 0.3],
		["#f8a6c5", 0.72],
		["#ffd0e0", 1],
	],
} as const;

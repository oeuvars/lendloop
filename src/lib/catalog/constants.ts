import type { ToolCategory } from "../../../shared/types";

/**
 * How listing categories read on screen.
 */
export const CATEGORY_DISPLAY = {
	/** Name of each category, in the order lists are grouped. */
	NAMES: {
		"power-tools": "Power tools",
		"hand-tools": "Hand tools",
		garden: "Garden",
		kitchen: "Kitchen",
		camping: "Camping",
		cleaning: "Cleaning",
		automotive: "Automotive",
		other: "Other",
	} satisfies Record<ToolCategory, string>,
} as const;

/**
 * How the server reads the public list.
 */
export const CATALOG_FETCH = {
	/** Longest wait for Convex before the page renders without the list (in milliseconds). */
	TIMEOUT_MS: 5000,
} as const;

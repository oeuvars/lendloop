import type { ToolCondition } from "../../../shared/types";

/**
 * How tool conditions read on screen.
 */
export const CONDITION_DISPLAY = {
	/** Name of each condition. */
	NAMES: {
		new: "New",
		good: "Good",
		fair: "Fair",
		worn: "Worn",
	} satisfies Record<ToolCondition, string>,

	/** Stands before the name of a condition where nothing else says what the word is about. */
	LABEL: "Condition",
} as const;

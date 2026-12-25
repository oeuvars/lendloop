import type { StageGroupId } from "@/lib/automation-health/types";

/**
 * Words of the automation screen.
 */
export const AUTOMATION_SCREEN = {
	/** Said while the health of the automation loads. */
	LOADING: "Loading automation health",
} as const;

/**
 * How the stages of each group stand once the groups are side by side, from 64rem of pane. The columns
 * and the padding put the rules of all seven stages at even steps, with the middle group wider.
 */
export const STAGE_COLUMNS = {
	/** The classes of each group's list. */
	BY_GROUP: {
		onTheWay:
			"@min-[64rem]/pane:grid-cols-[minmax(0,142fr)_minmax(0,130fr)_minmax(0,130fr)] @min-[64rem]/pane:pr-3",
		// Its padding leaves room for the rule of its first stage, which is clipped at the edge of a list.
		arrived: "@min-[64rem]/pane:grid-cols-1 @min-[64rem]/pane:px-3",
		needsALook:
			"@min-[64rem]/pane:grid-cols-[minmax(0,130fr)_minmax(0,130fr)_minmax(0,142fr)] @min-[64rem]/pane:pl-3",
	} satisfies Record<StageGroupId, string>,
} as const;

import type { StageGroupId } from "@/lib/automation-health/types";

/**
 * Words of the automation screen.
 */
export const AUTOMATION_SCREEN = {
	/** Said while the health of the automation loads. */
	LOADING: "Loading automation health",

	/** Heads the workflows that run on a schedule. */
	SCHEDULE_TITLE: "Scheduled workflows",

	/** Heads the errors the workflows reported. */
	FAILURES_TITLE: "Recent failures",

	/** Rows of failures in the placeholder. */
	PLACEHOLDER_FAILURES: 3,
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

/**
 * Classes that the automation screen and its placeholder share.
 */
export const AUTOMATION_LAYOUT = {
	/** Gives the small titles of the groups more room under the title of the page. */
	ROOT: "pane-wide:mt-2",

	/** The two sections under the stages. Both widths are `@min` variants, so that the wider one wins. */
	SECTIONS:
		"mt-12 grid grid-cols-1 gap-y-12 @min-[40rem]/pane:grid-cols-2 @min-[64rem]/pane:grid-cols-[minmax(0,462fr)_minmax(0,682fr)]",

	/** The scheduled workflows. */
	SCHEDULE: "pane-wide:pr-6",

	/** The recent failures. */
	FAILURES: "@min-[64rem]/pane:pl-3",
} as const;

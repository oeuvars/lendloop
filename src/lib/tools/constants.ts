import { ROUTE_QUERY } from "@/lib/routes/constants";
import { LISTING_LIMITS } from "../../../shared/constants";
import type { ListingRemover, ToolCondition } from "../../../shared/types";
import type { ListingDraft } from "./types";

/**
 * The list of every tool.
 */
export const TOOL_BROWSE = {
	/** Tools read for each page of the list. */
	PAGE_SIZE: 20,

	/** Query parameter that holds the chosen category. */
	CATEGORY_PARAM: ROUTE_QUERY.CATEGORY,

	/** Label of the filter that shows every category. */
	ALL_LABEL: "All",
} as const;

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
} as const;

/**
 * How a removed listing reads to its owner.
 */
export const REMOVAL_DISPLAY = {
	/** Status of a removed listing, by who removed it. */
	LABELS: {
		owner: "Removed by you",
		admin: "Removed by an admin",
	} satisfies Record<ListingRemover, string>,

	/** Status when the server does not say who removed it. */
	UNKNOWN: "Removed",
} as const;

/**
 * The form for a listing.
 */
export const LISTING_FORM = {
	/** What a new listing starts from. */
	BLANK_DRAFT: { name: "", category: "", condition: "", description: "" } satisfies ListingDraft,
} as const;

/**
 * Why a listing draft cannot be saved.
 */
export const LISTING_PROBLEMS = {
	/** The trimmed name is under the limit. */
	NAME_TOO_SHORT: `Use at least ${LISTING_LIMITS.NAME_MIN_LENGTH} characters.`,

	/** The trimmed name is over the limit. */
	NAME_TOO_LONG: `Use ${LISTING_LIMITS.NAME_MAX_LENGTH} characters or fewer.`,

	/** No category is chosen. */
	CATEGORY_MISSING: "Choose a category.",

	/** No condition is chosen. */
	CONDITION_MISSING: "Choose a condition.",

	/** The trimmed description is over the limit. */
	DESCRIPTION_TOO_LONG: `Use ${LISTING_LIMITS.DESCRIPTION_MAX_LENGTH} characters or fewer.`,
} as const;

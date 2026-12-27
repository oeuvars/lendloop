import { ROUTE_QUERY } from "@/lib/routes/constants";
import { LISTING_LIMITS } from "../../../shared/constants";
import type { ListingRemover } from "../../../shared/types";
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
 * How Home reads the list of tools for the free ones.
 */
export const FREE_TOOL_READ = {
	/** Tools read at once. */
	PAGE_SIZE: 60,
} as const;

/**
 * The hash that orders the free tools of a day, the 32-bit FNV-1a.
 */
export const FREE_TOOL_HASH = {
	/** What the hash starts from. */
	OFFSET: 0x811c9dc5,

	/** What the hash is multiplied by after each character. */
	PRIME: 0x01000193,
} as const;

/**
 * The headings a person's listings stand under.
 */
export const LISTING_GROUPS = {
	/** Listings neighbors can see. */
	LISTED: "Listed",

	/** Listings that were taken down. */
	REMOVED: "Removed",
} as const;

/**
 * What a person who has listed nothing is told.
 */
export const LISTING_OFFER = {
	/** What listing a tool leads to. The words before it speak of tools, so it says "one". */
	INVITATION: "List one and your neighbors can ask to borrow it.",
} as const;

/**
 * Words about the removal of a listing.
 */
export const REMOVAL_DISPLAY = {
	/** Title over the offer to remove a listing. */
	OFFER_TITLE: "Remove this listing",

	/** Label of the button that asks for the removal, and of the one that confirms it. */
	ACTION: "Remove listing",

	/** Label of the button that leaves the question without removing anything. */
	KEEP: "Keep listing",

	/** What the removal did, on the opened listing. */
	OUTCOME: "Neighbors no longer see it.",

	/** At the right of the owner's row, under the heading for removed ones, by who removed it. */
	STATUSES: {
		owner: "By you",
		admin: "By an admin",
	} satisfies Record<ListingRemover, string>,

	/** Heads the listing its owner opens, where its form was, by who removed it. */
	TITLES: {
		owner: "You removed this listing.",
		admin: "An admin removed this listing.",
	} satisfies Record<ListingRemover, string>,

	/** Heads the listing its owner opens when the server does not say who removed it. */
	UNKNOWN_TITLE: "This listing was removed.",
} as const;

/**
 * The form for a listing.
 */
export const LISTING_FORM = {
	/** What a new listing starts from. */
	BLANK_DRAFT: { name: "", category: "", condition: "", description: "", photo: null } satisfies ListingDraft,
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

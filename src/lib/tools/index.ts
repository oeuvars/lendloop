import { APP_ROUTES } from "@/lib/routes/constants";
import type { Id } from "../../../convex/_generated/dataModel";
import { LISTING_LIMITS, TOOL } from "../../../shared/constants";
import type { Listing, ToolCategory, ToolCondition } from "../../../shared/types";
import { LISTING_PROBLEMS, TOOL_BROWSE } from "./constants";
import type { ListingCheck, ListingDraft, ListingProblems } from "./types";

/** Rules for showing and listing tools. */
export class Tools {
	/** The category a text names, or undefined for anything else. */
	categoryFrom(value: string | null): ToolCategory | undefined {
		return TOOL.CATEGORIES.find((category) => category === value);
	}

	/** The condition a text names, or undefined for anything else. */
	conditionFrom(value: string): ToolCondition | undefined {
		return TOOL.CONDITIONS.find((condition) => condition === value);
	}

	/** The list of tools, narrowed to a category when one is given. */
	browsePath(category?: ToolCategory) {
		if (!category) return APP_ROUTES.TOOLS;

		return `${APP_ROUTES.TOOLS}?${TOOL_BROWSE.CATEGORY_PARAM}=${category}`;
	}

	/** The page of one tool. */
	pathTo(toolId: Id<"tools">) {
		return `${APP_ROUTES.TOOLS}/${toolId}`;
	}

	/** Listed ones first, then removed ones, each group in the order it arrived. */
	listedFirst(listings: Listing[]) {
		return [...listings].sort((first, second) => Number(second.isListed) - Number(first.isListed));
	}

	/** Trims the text before measuring it, as the server does. */
	checkDraft({ name, category, condition, description }: ListingDraft): ListingCheck {
		const trimmedName = name.trim();
		const trimmedDescription = description.trim();
		const problems: ListingProblems = {};

		const { NAME_MIN_LENGTH, NAME_MAX_LENGTH } = LISTING_LIMITS;
		if (trimmedName.length < NAME_MIN_LENGTH) problems.name = LISTING_PROBLEMS.NAME_TOO_SHORT;
		if (trimmedName.length > NAME_MAX_LENGTH) problems.name = LISTING_PROBLEMS.NAME_TOO_LONG;
		if (!category) problems.category = LISTING_PROBLEMS.CATEGORY_MISSING;
		if (!condition) problems.condition = LISTING_PROBLEMS.CONDITION_MISSING;
		if (trimmedDescription.length > LISTING_LIMITS.DESCRIPTION_MAX_LENGTH) {
			problems.description = LISTING_PROBLEMS.DESCRIPTION_TOO_LONG;
		}

		if (!category || !condition || Object.keys(problems).length > 0) return { listing: null, problems };

		return {
			listing: { name: trimmedName, category, condition, description: trimmedDescription },
			problems,
		};
	}
}

export const tools = new Tools();

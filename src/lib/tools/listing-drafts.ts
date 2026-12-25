import { LISTING_LIMITS } from "../../../shared/constants";
import { LISTING_PROBLEMS } from "./constants";
import type { ListingCheck, ListingDraft, ListingFields, ListingProblems } from "./types";

/** What the listing form holds, and whether it can be sent. */
export class ListingDrafts {
	/** What the form of a listing shows before anything is typed. */
	of({ name, category, condition, description }: ListingFields): ListingDraft {
		return { name, category, condition, description };
	}

	/** Whether the two hold the same text and choices, spaces included. */
	isSame(first: ListingDraft, second: ListingDraft) {
		return (
			first.name === second.name &&
			first.category === second.category &&
			first.condition === second.condition &&
			first.description === second.description
		);
	}

	/** Trims the text before measuring it, as the server does. */
	check({ name, category, condition, description }: ListingDraft): ListingCheck {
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

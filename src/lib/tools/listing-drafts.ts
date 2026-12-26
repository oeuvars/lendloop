import { photos } from "@/lib/photos";
import type { PreparedPicture } from "@/lib/photos/types";
import { LISTING_LIMITS } from "../../../shared/constants";
import type { Listing, ToolPhoto } from "../../../shared/types";
import { LISTING_PROBLEMS } from "./constants";
import type { KeptDraft, ListingCheck, ListingDraft, ListingFields, ListingProblems } from "./types";

/** What the listing form holds, whether it can be sent, and what is kept of it until then. */
export class ListingDrafts {
	/** What the form of a listing shows before anything is typed. */
	of({ name, category, condition, description, photo }: ListingFields & Pick<Listing, "photo">): ListingDraft {
		return { name, category, condition, description, photo };
	}

	/** What the form shows: the kept draft over what is saved. */
	shown(kept: KeptDraft | undefined, saved: ListingDraft): ListingDraft {
		if (!kept) return saved;

		return { ...kept, photo: kept.photo === undefined ? saved.photo : kept.photo };
	}

	/**
	 * The draft after a change, or undefined once it holds what is saved. While a save is on its way it is
	 * kept either way, because what is saved is about to change.
	 */
	changed(
		kept: KeptDraft | undefined,
		{ changes, saved, isSending }: { changes: Partial<KeptDraft>; saved: ListingDraft; isSending: boolean },
	): KeptDraft | undefined {
		const next: KeptDraft = { ...(kept ?? this.fieldsOf(saved)), ...changes };
		// Back at the saved picture, the draft follows the listing again.
		if (next.photo !== undefined && this.isSamePicture(next.photo, saved.photo)) delete next.photo;
		const isUntouched = !isSending && next.photo === undefined && this.hasSameFields(next, saved);

		return isUntouched ? undefined : next;
	}

	/** The draft after `sent` was saved: nothing, unless more was done since. */
	afterSending(kept: KeptDraft | undefined, sent: ListingDraft): KeptDraft | undefined {
		if (!kept) return undefined;

		const { photo, ...text } = kept;
		const isPictureSaved = photo === undefined || this.isSamePicture(photo, sent.photo);
		if (!isPictureSaved) return kept;

		return this.hasSameFields(kept, sent) ? undefined : text;
	}

	/**
	 * What a save does with the picture: a chosen one is sent, null takes the saved one away, and
	 * undefined leaves the listing's picture as it is.
	 */
	pictureChange({ photo }: ListingDraft, saved: ListingDraft): PreparedPicture | null | undefined {
		if (photos.isPrepared(photo)) return photo;

		return photo === null && saved.photo !== null ? null : undefined;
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

	/** The text and choices without the picture. */
	private fieldsOf({ name, category, condition, description }: ListingDraft): KeptDraft {
		return { name, category, condition, description };
	}

	private hasSameFields(first: Omit<ListingDraft, "photo">, second: Omit<ListingDraft, "photo">) {
		return (
			first.name === second.name &&
			first.category === second.category &&
			first.condition === second.condition &&
			first.description === second.description
		);
	}

	/** Pictures are told apart by their address. */
	private isSamePicture(first: ToolPhoto | null, second: ToolPhoto | null) {
		return first?.large === second?.large;
	}
}

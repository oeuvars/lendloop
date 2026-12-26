import type { StatusTone } from "@/components/ui/types";
import type { PreparedPicture } from "@/lib/photos/types";
import type { Id } from "../../../convex/_generated/dataModel";
import type { Listing, StoredPhoto, ToolCategory, ToolCondition, ToolPhoto } from "../../../shared/types";

/** What the listing form holds. An empty choice has not been made yet. */
export interface ListingDraft {
	name: string;
	category: ToolCategory | "";
	condition: ToolCondition | "";
	description: string;
	/** The saved picture, one that was chosen and is still to be sent, or none. */
	photo: ToolPhoto | PreparedPicture | null;
}

/**
 * A draft as it is kept between looks. `photo` is there only once a picture was chosen or taken away, so
 * that until then the listing's own picture shows, also one that arrives with a live update.
 */
export type KeptDraft = Omit<ListingDraft, "photo"> & { photo?: PreparedPicture | null };

/** The fields of a listing as they are sent to the server. */
export type ListingFields = Pick<Listing, "name" | "category" | "condition" | "description">;

/** What a save sends. `photo` puts a picture there, null takes it away, and without it the picture stays. */
export type ListingSubmission = ListingFields & { photo?: StoredPhoto | null };

/** One sentence for each field that stops a save. */
export type ListingProblems = Partial<Record<keyof ListingFields, string>>;

/** A draft after checking. `listing` is null while any field has a problem. */
export interface ListingCheck {
	listing: ListingFields | null;
	problems: ListingProblems;
}

/** The listings that stand under one heading. */
export interface ListingGroup {
	title: string;
	listings: Listing[];
}

/** A person's listings as they are listed. `ids` are in the order of the rows. */
export interface ListingQueue {
	groups: ListingGroup[];
	ids: Id<"tools">[];
}

/** What the loans say about one of the person's listings. */
export interface ListingStanding {
	/** The word at the right of its row. Null for a removed one whose remover the server does not name. */
	status: { label: string; tone: StatusTone } | null;
	/** The facts under its name when it is opened. */
	specifications: string[];
	/** Why it cannot be removed. Null when it can be, and for one that is already removed. */
	removalBlocker: string | null;
}

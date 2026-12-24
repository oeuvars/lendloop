import type { Listing, ToolCategory, ToolCondition } from "../../../shared/types";

/** What the listing form holds. An empty choice has not been made yet. */
export interface ListingDraft {
	name: string;
	category: ToolCategory | "";
	condition: ToolCondition | "";
	description: string;
}

/** The fields of a listing as they are sent to the server. */
export type ListingFields = Pick<Listing, "name" | "category" | "condition" | "description">;

/** One sentence for each field that stops a save. */
export type ListingProblems = Partial<Record<keyof ListingDraft, string>>;

/** A draft after checking. `listing` is null while any field has a problem. */
export interface ListingCheck {
	listing: ListingFields | null;
	problems: ListingProblems;
}

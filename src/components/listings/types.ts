import type { ListingDraft } from "@/lib/tools/types";
import type { Id } from "../../../convex/_generated/dataModel";
import type { LISTING_DRAFTS } from "./constants";

/** Which listing a draft belongs to. */
export type DraftKey = Id<"tools"> | typeof LISTING_DRAFTS.NEW_KEY;

/** What a person has typed into listings, kept until it is saved or cancelled. */
export interface ListingDraftStore {
	/** Undefined while nothing is typed, and the form then follows the listing. */
	draftOf: (key: DraftKey) => ListingDraft | undefined;
	/** Whether a save of this listing is on its way. */
	isSending: (key: DraftKey) => boolean;
	/** `saved` is what the form shows with nothing typed. Typing back to it drops the draft. */
	change: (key: DraftKey, edit: { changes: Partial<ListingDraft>; saved: ListingDraft }) => void;
	drop: (key: DraftKey) => void;
	startSending: (key: DraftKey) => void;
	/** After a success, pass what was sent. The draft goes unless more was typed since. */
	stopSending: (key: DraftKey, success?: { sent: ListingDraft }) => void;
}

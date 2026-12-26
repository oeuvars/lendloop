import type { PreparedPicture } from "@/lib/photos/types";
import type { KeptDraft, ListingDraft } from "@/lib/tools/types";
import type { Id } from "../../../convex/_generated/dataModel";
import type { LISTING_DRAFTS } from "./constants";

/** Which listing a draft belongs to. */
export type DraftKey = Id<"tools"> | typeof LISTING_DRAFTS.NEW_KEY;

/** What is happening to the picture of one draft. */
export interface PictureActivity {
	/** Whether a chosen file is being opened and made small. */
	isReading: boolean;
	/** How much of the picture has been sent, in percent. Null while none is being sent. */
	percentSent: number | null;
	/** The sentence at the field after the picture failed, or null. */
	problem: string | null;
}

/** How the reading of a chosen file ended. */
export type PictureReading = { picture: PreparedPicture } | { problem: string };

/** What a person has typed and chosen for listings, kept until it is saved or cancelled. */
export interface ListingDraftStore {
	/** Undefined while nothing is typed or chosen, and the form then follows the listing. */
	draftOf: (key: DraftKey) => KeptDraft | undefined;
	/** Whether a save of this listing is on its way. */
	isSending: (key: DraftKey) => boolean;
	/** `saved` is what the form shows with nothing typed. Coming back to it drops the draft. */
	change: (key: DraftKey, edit: { changes: Partial<KeptDraft>; saved: ListingDraft }) => void;
	drop: (key: DraftKey) => void;
	startSending: (key: DraftKey) => void;
	/** After a success, pass what was sent. The draft goes unless more was typed since. */
	stopSending: (key: DraftKey, success?: { sent: ListingDraft }) => void;
	pictureOf: (key: DraftKey) => PictureActivity;
	notePicture: (key: DraftKey, activity: Partial<PictureActivity>) => void;
	/**
	 * Opens a chosen file and puts its picture in the draft, also while the person looks elsewhere.
	 * Resolves to null when the draft was dropped or another choice was made meanwhile.
	 */
	choosePicture: (key: DraftKey, choice: { file: File; saved: ListingDraft }) => Promise<PictureReading | null>;
	/** The reading that is under way for this draft, if one is. A save waits for it. */
	readingOf: (key: DraftKey) => Promise<PictureReading | null> | undefined;
	removePicture: (key: DraftKey, edit: { saved: ListingDraft }) => void;
}

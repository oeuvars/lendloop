import type { DateWriter } from "@/lib/dates/writer";
import { TOOL } from "../../../shared/constants";
import type {
	IncomingLoan,
	Listing,
	ToolCategory,
	ToolCondition,
	ToolSummary,
} from "../../../shared/types";
import { FreeTools } from "./free-tools";
import { ListingDrafts } from "./listing-drafts";
import { ListingQueues } from "./listing-queues";
import { ListingStandings } from "./listing-standings";
import type { KeptDraft, ListingDraft, ListingFields } from "./types";

/** Rules for showing and listing tools. */
export class Tools {
	private readonly drafts = new ListingDrafts();
	private readonly free = new FreeTools();
	private readonly queues = new ListingQueues();
	private readonly standings = new ListingStandings();

	/** The category a text names, or undefined for anything else. */
	categoryFrom(value: string | null): ToolCategory | undefined {
		return TOOL.CATEGORIES.find((category) => category === value);
	}

	/** The condition a text names, or undefined for anything else. */
	conditionFrom(value: string): ToolCondition | undefined {
		return TOOL.CONDITIONS.find((condition) => condition === value);
	}

	/** The tools a person can borrow on `date`, in the order of that day. */
	freeOn(date: string, { tools }: { tools: ToolSummary[] }) {
		return this.free.on(date, { tools });
	}

	/** The person's listings under their headings, and their ids in the order of the rows. */
	queueOf(listings: Listing[]) {
		return this.queues.of(listings);
	}

	/** The question that heads the dialog before a listing is removed. */
	removalQuestionFor({ name }: Pick<Listing, "name">) {
		return `Remove ${name}?`;
	}

	/** What the lender's loans say about one listing. */
	standingOf(listing: Listing, context: { loans: IncomingLoan[]; dates: DateWriter }) {
		return this.standings.of(listing, context);
	}

	/** What the form of a listing shows before anything is typed. */
	draftOf(listing: ListingFields & Pick<Listing, "photo">) {
		return this.drafts.of(listing);
	}

	/** What the form shows: the kept draft over what is saved. */
	shownDraft(kept: KeptDraft | undefined, saved: ListingDraft) {
		return this.drafts.shown(kept, saved);
	}

	/** The draft to keep after a change, or undefined once it holds what is saved. */
	changedDraft(
		kept: KeptDraft | undefined,
		edit: { changes: Partial<KeptDraft>; saved: ListingDraft; isSending: boolean },
	) {
		return this.drafts.changed(kept, edit);
	}

	/** The draft to keep after `sent` was saved. */
	draftAfterSending(kept: KeptDraft | undefined, sent: ListingDraft) {
		return this.drafts.afterSending(kept, sent);
	}

	/** What a save does with the picture. */
	pictureChange(draft: ListingDraft, saved: ListingDraft) {
		return this.drafts.pictureChange(draft, saved);
	}

	checkDraft(draft: ListingDraft) {
		return this.drafts.check(draft);
	}
}

export const tools = new Tools();

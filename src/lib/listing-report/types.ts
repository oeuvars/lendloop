import type { DayCount } from "@/components/ui/day-strip/types";
import type { StatusTone } from "@/components/ui/types";

/** What one row of the listings says beside the tool's name. */
export interface ListingRow {
	/** Who lists the tool. */
	line: string;
	status: string;
	tone: StatusTone;
}

/** The days drawn for the open loans of a listing. */
export interface ListingStrip {
	/** What the strip shows, in sentences. */
	label: string;
	/** The `YYYY-MM-DD` of the first day. */
	startDate: string;
	dayCount: DayCount;
}

/** What is going on with a listing. */
export interface ListingSituation {
	title: string;
	/** What the title leaves to say. */
	note?: string;
	/** Null while no loan is open. */
	strip: ListingStrip | null;
}

/** The words around removing a listing. */
export interface ListingRemoval {
	/** Heads the offer to remove it. */
	title: string;
	/** What removing does, said beside the button. */
	explanation: string;
	/** The button that asks, and the one that confirms. */
	action: string;
	/** The button that leaves the dialog without removing anything. */
	wayOut: string;
	/** The question that heads the dialog. */
	question: string;
	/** What the dialog says will happen. */
	warning: string;
	/** Said once the listing is removed. */
	confirmation: string;
}

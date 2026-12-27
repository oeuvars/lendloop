import type { LoanBarState } from "@/components/ui/day-strip/types";
import type { NotificationKind, NotificationStatus } from "../../../shared/types";
import type { LoanPhase } from "./types";

/**
 * The words of a loan's notification history. An outcome is a noun followed by what became of it.
 */
export const ACTIVITY_WORDS = {
	/** What each kind of message is called. */
	NOUNS: {
		"loan.requested": "Request notice",
		"loan.approved": "Approval notice",
		"loan.declined": "Decline notice",
		"loan.cancelled": "Cancellation notice",
		"loan.expired": "Expiry notice",
		"loan.returned": "Return notice",
		"loan.overdue": "Reminder",
	} satisfies Record<NotificationKind, string>,

	/** What became of a message in each state. Only a sent one is followed by its age. */
	OUTCOMES: {
		queued: "is being sent",
		dispatched: "is being sent",
		claimed: "is being sent",
		sent: "sent",
		failed: "has not been sent yet",
		unconfirmed: "not confirmed",
		dead: "could not be delivered",
	} satisfies Record<NotificationStatus, string>,
} as const;

/**
 * The titles of the groups in the lists of loans, with the note that stands where there is no row yet.
 */
export const QUEUE_GROUPS = {
	/** Requests that wait for this person's answer. Incoming shows the note while nobody has asked. */
	TO_ANSWER: {
		title: "To answer",
		note: "When a neighbor asks to borrow one of your tools, you answer here.",
	},

	/** Every approved loan a lender has. */
	APPROVED: { title: "Approved" },

	/** Every request and loan a borrower still has running. */
	OPEN: { title: "Open" },

	/** Returned, declined, cancelled and expired loans. */
	CLOSED: { title: "Closed" },
} as const;

/**
 * What a person who has borrowed nothing is told.
 */
export const BORROWING_OFFER = {
	/** How a loan starts. A button that leads to the tools stands under it. */
	INVITATION: "Find a tool and ask for the days you need it.",
} as const;

/**
 * How the loans of one group are ordered.
 */
export const LOAN_ORDER = {
	/** A lower rank comes first: what is late asks for action before what is out, booked or asked for. */
	PHASE_RANKS: {
		late: 0,
		out: 1,
		booked: 2,
		requested: 3,
		closed: 4,
	} satisfies Record<LoanPhase, number>,
} as const;

/**
 * How a loan is drawn on a strip of days.
 */
export const LOAN_BARS = {
	/** The look of the bar over the agreed days. A late loan is out, and a closed one has no bar. */
	STATES: {
		requested: "asks",
		booked: "approved",
		out: "out",
		late: "out",
	} satisfies Record<Exclude<LoanPhase, "closed">, LoanBarState>,
} as const;

/**
 * How a count of people or things is written in a sentence.
 */
export const COUNT_WORDS = {
	/** The count the first word stands for. A sentence about a single one does not count it. */
	FIRST: 2,

	/** The words from `FIRST` upwards. A higher count is written in digits. */
	WORDS: ["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] as readonly string[],
} as const;

/**
 * What a lender reads about several requests for one tool.
 */
export const REQUEST_NOTES = {
	/** Under two requests. */
	PAIR: "Approving one declines the other, and both get an email.",

	/** Under three or more, which need not all share days with each other. */
	SEVERAL: "Approving one declines every request that shares its days, and each neighbor gets an email.",

	/** Follows the names of neighbors of whom no two want the same day. */
	DIFFERENT_DAYS: "want different days.",
} as const;

/**
 * How often a tool has gone out, among the facts under its name. `LentLoans` writes out a higher number.
 */
export const TIMES_LENT = {
	/** The tool has never gone out. */
	NEVER: "Not lent yet",

	/** It has gone out once, and may be out on that loan now. */
	ONCE: "Lent once",
} as const;

/**
 * The reminders of a late loan.
 */
export const REMINDERS = {
	/** Names the row of marks under the bars. */
	LABEL: "Reminders",

	/** Under the day a reminder went. */
	SENT: "Sent",

	/** Under the day the next one goes. */
	NEXT: "Next",

	/**
	 * States of a reminder that counts towards the most a loan receives and sets the day of the next.
	 * The server decides by the same ones.
	 */
	COUNTED_STATUSES: ["claimed", "sent", "unconfirmed"] as readonly NotificationStatus[],
} as const;

/**
 * What a lender reads about a closed loan when the sentence names nobody.
 */
export const LENDER_ENDINGS = {
	/** Marked returned before its first day. */
	CALLED_OFF: "You called this loan off.",

	/** Turned down by the lender or by a conflicting approval. */
	DECLINED: "This request was declined.",

	/** The start date passed with no answer. */
	EXPIRED: "This request expired without an answer.",
} as const;

/**
 * What a borrower reads about a closed loan when the sentence names nobody.
 */
export const BORROWER_ENDINGS = {
	/** Turned down by the lender or by a conflicting approval. */
	DECLINED: "Your request was declined.",

	/** Withdrawn before the lender answered. */
	REQUEST_CANCELLED: "You cancelled this request.",

	/** Withdrawn after the lender approved it. */
	LOAN_CANCELLED: "You cancelled this loan.",

	/** The start date passed with no answer. */
	EXPIRED: "Your request expired without an answer.",
} as const;

/**
 * What the bar of a borrower's own loan says on a strip of days.
 */
export const BORROWER_BARS = {
	/** Waiting for the lender. */
	REQUESTED: "Requested",

	/** Approved, with its first day ahead. */
	APPROVED: "Approved",

	/** Picked up and not yet marked returned. */
	OUT: "You have it",
} as const;

/**
 * How several names or things are written in one sentence.
 */
export const LIST_FORMAT = {
	/** This locale puts no comma before "and". */
	LOCALE: "en-GB",
} as const;

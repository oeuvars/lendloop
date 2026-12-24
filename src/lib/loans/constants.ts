import type { NotificationKind, NotificationStatus } from "../../../shared/types";

/**
 * The words of a loan's notification history. A sentence is a noun followed by an outcome.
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

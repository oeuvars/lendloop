import { loanDates } from "@/lib/dates";
import type { LoanActivity } from "../../../shared/types";
import { ACTIVITY_WORDS } from "./constants";
import type { LoanActivityLine } from "./types";

/** Says what happened to the messages about a loan. */
export class LoanHistory {
	/** Newest first. */
	lines({ activity, now }: { activity: LoanActivity[]; now: number }): LoanActivityLine[] {
		return [...activity]
			.sort((first, second) => this.momentOf(second) - this.momentOf(first))
			.map((notification) => ({
				notificationId: notification.notificationId,
				sentence: this.describe(notification, { now }),
			}));
	}

	/** "Reminder sent 2 days ago". */
	describe(notification: LoanActivity, { now }: { now: number }) {
		const { kind, status } = notification;
		const sentence = `${ACTIVITY_WORDS.NOUNS[kind]} ${ACTIVITY_WORDS.OUTCOMES[status]}`;

		return status === "sent"
			? `${sentence} ${loanDates.describeAge({ at: this.momentOf(notification), now })}`
			: sentence;
	}

	private momentOf({ sentAt, createdAt }: LoanActivity) {
		return sentAt ?? createdAt;
	}
}

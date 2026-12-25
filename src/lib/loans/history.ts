import type { DateWriter } from "@/lib/dates/writer";
import type { LoanActivity } from "../../../shared/types";
import { ACTIVITY_WORDS } from "./constants";
import type { LoanActivityLine } from "./types";

/** Says what happened to the messages about a loan. */
export class LoanHistory {
	/** Newest first. */
	lines({ activity, dates }: { activity: LoanActivity[]; dates: DateWriter }): LoanActivityLine[] {
		return [...activity]
			.sort((first, second) => this.momentOf(second) - this.momentOf(first))
			.map((notification) => this.line(notification, { dates }));
	}

	private line(notification: LoanActivity, { dates }: { dates: DateWriter }): LoanActivityLine {
		const { notificationId, kind, status } = notification;
		const at = this.momentOf(notification);
		const outcome = `${ACTIVITY_WORDS.NOUNS[kind]} ${ACTIVITY_WORDS.OUTCOMES[status]}`;

		return {
			notificationId,
			age: dates.age(at),
			outcome,
			sentence: status === "sent" ? `${outcome} ${dates.age(at, { isMidSentence: true })}` : outcome,
			isFailed: status === "dead",
		};
	}

	private momentOf({ sentAt, createdAt }: LoanActivity) {
		return sentAt ?? createdAt;
	}
}

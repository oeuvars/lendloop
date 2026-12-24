import { AUTOMATION_HEALTH } from "../../../shared/constants";
import type { NotificationStatus } from "../../../shared/types";

/**
 * How each state of a notification reads.
 */
export const NOTIFICATION_WORDS = {
	/** The name of each state and a word or two on what it means. */
	BY_STATUS: {
		queued: { name: "Queued", meaning: "waiting to send" },
		dispatched: { name: "Dispatched", meaning: "handed over" },
		claimed: { name: "Claimed", meaning: "sending now" },
		sent: { name: "Sent", meaning: "delivered" },
		failed: { name: "Failed", meaning: "not sent yet" },
		unconfirmed: { name: "Unconfirmed", meaning: "outcome unknown" },
		dead: { name: "Dead", meaning: "gave up" },
	} satisfies Record<NotificationStatus, { name: string; meaning: string }>,
} as const;

/**
 * What is said about a scheduled workflow that needs attention.
 */
export const HEARTBEAT_WARNING = {
	/** It has not called once. */
	NEVER: "Has never called",

	/** Its last call is older than the allowed silence. */
	STALE: `No call in over ${AUTOMATION_HEALTH.HEARTBEAT_STALE_AFTER_MS / (60 * 60 * 1000)} hours`,
} as const;

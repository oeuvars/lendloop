import { AUTOMATION_HEALTH } from "../../../shared/constants";
import type { NotificationStatus } from "../../../shared/types";
import type { StageGroupId } from "./types";

/**
 * How each state of a notification reads.
 */
export const NOTIFICATION_WORDS = {
	/** The name of each state and a word or two on what it means. */
	BY_STATUS: {
		queued: { name: "Queued", meaning: "Waiting to send" },
		dispatched: { name: "Dispatched", meaning: "Handed over" },
		claimed: { name: "Claimed", meaning: "Sending now" },
		sent: { name: "Sent", meaning: "Delivered" },
		failed: { name: "Failed", meaning: "Not sent yet" },
		unconfirmed: { name: "Unconfirmed", meaning: "Outcome unknown" },
		dead: { name: "Dead", meaning: "Gave up" },
	} satisfies Record<NotificationStatus, { name: string; meaning: string }>,
} as const;

/**
 * The groups the states of a notification are counted in.
 */
export const STAGE_GROUPS = {
	/** The groups in the order they stand, each with its states in the order a message moves through them. */
	IN_ORDER: [
		{ id: "onTheWay", title: "On the way", statuses: ["queued", "dispatched", "claimed"], isTrouble: false },
		{ id: "arrived", title: "Arrived", statuses: ["sent"], isTrouble: false },
		{ id: "needsALook", title: "Needs a look", statuses: ["failed", "unconfirmed", "dead"], isTrouble: true },
	] satisfies readonly {
		id: StageGroupId;
		title: string;
		statuses: readonly NotificationStatus[];
		/** Whether a message that stands there asks for attention. */
		isTrouble: boolean;
	}[],
} as const;

/**
 * How long a scheduled workflow may be silent.
 */
export const HEARTBEAT_ALLOWANCE = {
	/** The allowed silence in hours. */
	HOURS: AUTOMATION_HEALTH.HEARTBEAT_STALE_AFTER_MS / (60 * 60 * 1000),
} as const;

/**
 * What is said about a scheduled workflow that needs attention.
 */
export const HEARTBEAT_WARNING = {
	/** It has not called once. */
	NEVER: "Has never called",

	/** Its last call is older than the allowed silence. */
	STALE: `No call in over ${HEARTBEAT_ALLOWANCE.HOURS} hours`,
} as const;

/**
 * How the scheduled workflows read.
 */
export const SCHEDULE_WORDS = {
	/** The name a person knows each workflow by, by its id. */
	NAMES: {
		"overdue-reminders": "Reminders",
	},

	/** Stands under the workflows and says when a warning appears. */
	NOTE: `They run every morning. A warning shows here after ${HEARTBEAT_ALLOWANCE.HOURS} hours without a call.`,
} as const;

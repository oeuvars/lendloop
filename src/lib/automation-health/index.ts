import { AUTOMATION_HEALTH, NOTIFICATION } from "../../../shared/constants";
import type { NotificationCount, WorkflowHeartbeat } from "../../../shared/types";
import { HEARTBEAT_WARNING, NOTIFICATION_WORDS } from "./constants";
import type { NotificationTally } from "./types";

/** Reads the health of the automation the way the admin screen shows it. */
export class HealthReport {
	/** One row for each counted state, in the order a notification moves through them. */
	tallies(counts: NotificationCount[]): NotificationTally[] {
		return NOTIFICATION.STATUSES.flatMap((status) => {
			const counted = counts.find((entry) => entry.status === status);
			if (!counted) return [];

			const amount = counted.isCapped ? `more than ${counted.count}` : `${counted.count}`;

			return [{ status, ...NOTIFICATION_WORDS.BY_STATUS[status], amount }];
		});
	}

	/** Why a scheduled workflow needs attention, or null while it calls as expected. */
	warningFor({ lastSeenAt }: WorkflowHeartbeat, { now }: { now: number }) {
		if (lastSeenAt === null) return HEARTBEAT_WARNING.NEVER;

		return now - lastSeenAt > AUTOMATION_HEALTH.HEARTBEAT_STALE_AFTER_MS ? HEARTBEAT_WARNING.STALE : null;
	}
}

export const healthReport = new HealthReport();

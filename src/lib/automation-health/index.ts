import type { DateWriter } from "@/lib/dates/writer";
import { AUTOMATION_HEALTH } from "../../../shared/constants";
import type {
	NotificationCount,
	NotificationStatus,
	WorkflowFailure,
	WorkflowHeartbeat,
} from "../../../shared/types";
import { HEARTBEAT_WARNING, NOTIFICATION_WORDS, SCHEDULE_WORDS, STAGE_GROUPS } from "./constants";
import type { NotificationStage, StageGroup } from "./types";

/** Reads the health of the automation the way the admin screen shows it. */
export class HealthReport {
	/** Every group in order, with a stage for each of its states that was counted. */
	groups(counts: NotificationCount[]): StageGroup[] {
		return STAGE_GROUPS.IN_ORDER.map(({ id, title, statuses, isTrouble }) => ({
			id,
			title,
			stages: this.stages(statuses, { counts, isTrouble }),
		}));
	}

	/** The name a person knows a workflow by, or its id when it has none. */
	workflowName(workflow: string) {
		const names: Readonly<Record<string, string>> = SCHEDULE_WORDS.NAMES;

		return names[workflow] ?? workflow;
	}

	/** "Last called today, 09:00". `at` is epoch milliseconds. */
	describeLastCall({ at, dates }: { at: number; dates: DateWriter }) {
		return `Last called ${dates.moment(at, { isMidSentence: true })}`;
	}

	/** Why a scheduled workflow needs attention, or null while it calls as expected. */
	warningFor({ lastSeenAt }: WorkflowHeartbeat, { now }: { now: number }) {
		if (lastSeenAt === null) return HEARTBEAT_WARNING.NEVER;

		return now - lastSeenAt > AUTOMATION_HEALTH.HEARTBEAT_STALE_AFTER_MS ? HEARTBEAT_WARNING.STALE : null;
	}

	/** Where a failure happened, to find it again in the workflow tool. */
	describeFailure({ workflow, node, executionId }: WorkflowFailure) {
		return `${workflow}, node ${node}, execution ${executionId}`;
	}

	private stages(
		statuses: readonly NotificationStatus[],
		{ counts, isTrouble }: { counts: NotificationCount[]; isTrouble: boolean },
	): NotificationStage[] {
		return statuses.flatMap((status) => {
			const counted = counts.find((entry) => entry.status === status);
			if (!counted) return [];

			const { count, isCapped } = counted;

			return [{ status, ...NOTIFICATION_WORDS.BY_STATUS[status], count, isCapped, isTrouble }];
		});
	}
}

export const healthReport = new HealthReport();

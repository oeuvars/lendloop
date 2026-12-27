"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { AUTOMATION_LAYOUT } from "./constants";
import { HealthPlaceholder } from "./health-placeholder";
import { RecentFailures } from "./recent-failures";
import { ScheduledWorkflows } from "./scheduled-workflows";
import { StageGroups } from "./stage-groups";

/** Whether messages arrive: the counts by stage, the scheduled workflows and what failed. */
export function HealthOverview() {
	const health = useQuery(api.admin.automationHealth);

	if (!health) return <HealthPlaceholder />;

	return (
		<div className={AUTOMATION_LAYOUT.ROOT}>
			<StageGroups counts={health.counts} />
			<div className={AUTOMATION_LAYOUT.SECTIONS}>
				<ScheduledWorkflows heartbeats={health.heartbeats} className={AUTOMATION_LAYOUT.SCHEDULE} />
				<RecentFailures failures={health.failures} className={AUTOMATION_LAYOUT.FAILURES} />
			</div>
		</div>
	);
}

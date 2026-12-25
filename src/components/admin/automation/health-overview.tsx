"use client";

import { useQuery } from "convex/react";
import { SkeletonRows } from "@/components/ui/skeleton";
import { api } from "../../../../convex/_generated/api";
import { AUTOMATION_SCREEN } from "./constants";
import { RecentFailures } from "./recent-failures";
import { ScheduledWorkflows } from "./scheduled-workflows";
import { StageGroups } from "./stage-groups";

/** Whether messages arrive: the counts by stage, the scheduled workflows and what failed. */
export function HealthOverview() {
	const health = useQuery(api.admin.automationHealth);

	if (!health) return <SkeletonRows label={AUTOMATION_SCREEN.LOADING} />;

	return (
		// Gives the small titles of the groups more room under the title of the page.
		<div className="pane-wide:mt-2">
			<StageGroups counts={health.counts} />
			{/* Both widths are `@min` variants, so that the wider one comes later in the style sheet and wins. */}
			<div className="mt-12 grid grid-cols-1 gap-y-12 @min-[40rem]/pane:grid-cols-2 @min-[64rem]/pane:grid-cols-[minmax(0,462fr)_minmax(0,682fr)]">
				<ScheduledWorkflows heartbeats={health.heartbeats} className="pane-wide:pr-6" />
				<RecentFailures failures={health.failures} className="@min-[64rem]/pane:pl-3" />
			</div>
		</div>
	);
}

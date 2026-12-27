"use client";

import { useId, type ComponentProps } from "react";
import { useDates } from "@/components/shell/use-dates";
import { useNow } from "@/components/shell/use-now";
import { classNames } from "@/components/ui/class-names";
import { Fact, FactList } from "@/components/ui/fact-list";
import { Heading } from "@/components/ui/heading";
import { healthReport } from "@/lib/automation-health";
import { SCHEDULE_WORDS } from "@/lib/automation-health/constants";
import type { WorkflowHeartbeat } from "../../../../shared/types";
import { AUTOMATION_SCREEN } from "./constants";

/** When each workflow that runs on a schedule last called in. */
export function ScheduledWorkflows({
	heartbeats,
	className,
	...props
}: ComponentProps<"section"> & { heartbeats: WorkflowHeartbeat[] }) {
	const titleId = useId();
	const dates = useDates();
	const now = useNow();

	return (
		<section aria-labelledby={titleId} className={classNames("min-w-0", className)} {...props}>
			<Heading id={titleId} className="text-title">
				{AUTOMATION_SCREEN.SCHEDULE_TITLE}
			</Heading>
			<FactList className="mt-3.5">
				{heartbeats.map((heartbeat) => {
					const { workflow, lastSeenAt } = heartbeat;
					const warning = healthReport.warningFor(heartbeat, { now });

					return (
						<Fact key={workflow} term={healthReport.workflowName(workflow)} isLate={warning !== null}>
							{lastSeenAt !== null && (
								<span className="block">{healthReport.describeLastCall({ at: lastSeenAt, dates })}</span>
							)}
							{warning && <span className="block">{warning}</span>}
						</Fact>
					);
				})}
			</FactList>
			<p className="mt-2 max-w-85 text-small text-ink-muted">{SCHEDULE_WORDS.NOTE}</p>
		</section>
	);
}

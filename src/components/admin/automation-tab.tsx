"use client";

import { useQuery } from "convex/react";
import { useId } from "react";
import { useNow } from "@/components/shell/use-now";
import { RecordList, RecordRow } from "@/components/ui/record-list";
import { SkeletonRows } from "@/components/ui/skeleton";
import { SpecificationList, SpecificationRow } from "@/components/ui/specification-list";
import { healthReport } from "@/lib/automation-health";
import { loanDates } from "@/lib/dates";
import { api } from "../../../convex/_generated/api";

export function AutomationTab() {
	const health = useQuery(api.admin.automationHealth);
	const now = useNow();
	const countsId = useId();
	const heartbeatsId = useId();
	const failuresId = useId();

	if (!health) return <SkeletonRows label="Loading automation health" />;

	return (
		<div className="flex flex-col gap-10">
			<section aria-labelledby={countsId}>
				<h2 id={countsId} className="text-heading">
					Notifications
				</h2>
				<SpecificationList className="mt-4 max-w-xl">
					{healthReport.tallies(health.counts).map(({ status, name, meaning, amount }) => (
						<SpecificationRow
							key={status}
							term={
								<>
									{name} <span className="normal-case">({meaning})</span>
								</>
							}
						>
							{amount}
						</SpecificationRow>
					))}
				</SpecificationList>
			</section>

			<section aria-labelledby={heartbeatsId}>
				<h2 id={heartbeatsId} className="text-heading">
					Scheduled workflows
				</h2>
				<SpecificationList className="mt-4 max-w-xl">
					{health.heartbeats.map((heartbeat) => {
						const warning = healthReport.warningFor(heartbeat, { now });

						return (
							<SpecificationRow key={heartbeat.workflow} term={heartbeat.workflow}>
								{heartbeat.lastSeenAt !== null && (
									<span className="block">
										Last called {loanDates.describeAge({ at: heartbeat.lastSeenAt, now })}
									</span>
								)}
								{warning && <span className="block text-signal">{warning}</span>}
							</SpecificationRow>
						);
					})}
				</SpecificationList>
			</section>

			<section aria-labelledby={failuresId}>
				<h2 id={failuresId} className="text-heading">
					Recent failures
				</h2>
				{health.failures.length === 0 ? (
					<p className="mt-4 text-small text-ink-muted">No workflow has failed recently.</p>
				) : (
					<RecordList className="mt-2">
						{health.failures.map((failure) => (
							<RecordRow
								key={failure.failureId}
								title={failure.message}
								details={
									<>
										<span className="min-w-0 wrap-anywhere">{failure.workflow}</span>
										<span className="min-w-0 normal-case wrap-anywhere">Node {failure.node}</span>
										<span>{loanDates.describeAge({ at: failure.occurredAt, now })}</span>
										<span className="min-w-0 normal-case wrap-anywhere">Execution {failure.executionId}</span>
									</>
								}
							/>
						))}
					</RecordList>
				)}
			</section>
		</div>
	);
}

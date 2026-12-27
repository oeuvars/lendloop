import { Fact, FactList } from "@/components/ui/fact-list";
import { Heading } from "@/components/ui/heading";
import { Skeleton } from "@/components/ui/skeleton";
import { healthReport } from "@/lib/automation-health";
import { SCHEDULE_WORDS } from "@/lib/automation-health/constants";
import { NOTIFICATION } from "../../../../shared/constants";
import { AUTOMATION_LAYOUT, AUTOMATION_SCREEN } from "./constants";
import { StageGroups } from "./stage-groups";

/**
 * The automation screen with everything that does not depend on its data: the stages, the titles and the
 * names of the workflows. The counts and the failures are still blocks.
 */
export function HealthPlaceholder() {
	const counts = NOTIFICATION.STATUSES.map((status) => ({ status, count: 0, isCapped: false }));

	return (
		<div role="status">
			<span className="sr-only">{AUTOMATION_SCREEN.LOADING}</span>
			<div aria-hidden="true" className={AUTOMATION_LAYOUT.ROOT}>
				<StageGroups counts={counts} isPending />
				<div className={AUTOMATION_LAYOUT.SECTIONS}>
					<div className={AUTOMATION_LAYOUT.SCHEDULE}>
						<Heading className="text-title">{AUTOMATION_SCREEN.SCHEDULE_TITLE}</Heading>
						<FactList className="mt-3.5">
							{Object.keys(SCHEDULE_WORDS.NAMES).map((workflow) => (
								<Fact key={workflow} term={healthReport.workflowName(workflow)}>
									<Skeleton className="h-3 w-40 max-w-full" />
								</Fact>
							))}
						</FactList>
						<p className="mt-2 max-w-85 text-small text-ink-muted">{SCHEDULE_WORDS.NOTE}</p>
					</div>
					<div className={AUTOMATION_LAYOUT.FAILURES}>
						<Heading className="text-title">{AUTOMATION_SCREEN.FAILURES_TITLE}</Heading>
						<div className="mt-1.5">
							{Array.from(Array(AUTOMATION_SCREEN.PLACEHOLDER_FAILURES).keys(), (row) => (
								<div key={row} className="border-b py-3.5">
									<div className="flex h-[1lh] items-center">
										<Skeleton className="h-4 w-2/3" />
									</div>
									<div className="flex h-[1lh] items-center text-small">
										<Skeleton className="h-2.5 w-1/3" />
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

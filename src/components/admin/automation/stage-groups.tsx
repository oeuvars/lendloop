import { useId } from "react";
import { classNames } from "@/components/ui/class-names";
import { Heading } from "@/components/ui/heading";
import { StageCount } from "@/components/ui/stage-count";
import { healthReport } from "@/lib/automation-health";
import type { StageGroup } from "@/lib/automation-health/types";
import type { NotificationCount } from "../../../../shared/types";
import { STAGE_COLUMNS } from "./constants";

/** The stages of one group under its title and a rule. */
function Group({ group, isPending }: { group: StageGroup; isPending: boolean }) {
	const titleId = useId();

	return (
		<section aria-labelledby={titleId} className="flex min-w-0 flex-col">
			<Heading
				id={titleId}
				className={classNames(
					"pb-2 text-small text-ink-muted",
					group.id !== "onTheWay" && "@min-[64rem]/pane:pl-3",
				)}
			>
				{group.title}
			</Heading>
			{/* The clip hides the rule that the first stage of a row would draw at its left. */}
			<ul
				className={classNames(
					"grid grow grid-cols-[repeat(3,1fr)] gap-x-6 overflow-x-clip border-y border-t-ink @min-[64rem]/pane:min-h-47",
					STAGE_COLUMNS.BY_GROUP[group.id],
				)}
			>
				{group.stages.map(({ status, ...stage }) => (
					<StageCount key={status} {...stage} isPending={isPending} />
				))}
			</ul>
		</section>
	);
}

/** How many notifications stand at each stage of delivery. */
export function StageGroups({
	counts,
	isPending = false,
}: {
	counts: NotificationCount[];
	/** Shows the stages with a still block where each count will be. */
	isPending?: boolean;
}) {
	return (
		<div className="grid gap-y-8 @min-[64rem]/pane:grid-cols-[minmax(0,462fr)_minmax(0,220fr)_minmax(0,462fr)]">
			{healthReport.groups(counts).map((group) => (
				<Group key={group.id} group={group} isPending={isPending} />
			))}
		</div>
	);
}

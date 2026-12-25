"use client";

import { useQuery } from "convex/react";
import { useOpenedId } from "@/components/shell/use-opened-id";
import { Subheading } from "@/components/ui/heading";
import { PersonDisc } from "@/components/ui/person-disc";
import { EmptyQueue } from "@/components/ui/queue/empty-queue";
import { QueueGroup } from "@/components/ui/queue/queue-group";
import { QueueItem } from "@/components/ui/queue/queue-item";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { lenderRoll } from "@/lib/lender-roll";
import { LENDER_WORDS } from "@/lib/lender-roll/constants";
import { paths } from "@/lib/routes";
import { api } from "../../../../convex/_generated/api";
import { LENDER_SECTION } from "./constants";
import { NoLendersExplanation } from "./no-lenders-explanation";

/** Everyone who owns a listing, those who list a tool now first. */
export function LenderList() {
	const lenders = useQuery(api.admin.lenders);
	const queue = lenders && lenderRoll.queue(lenders);
	const openedId = useOpenedId(queue?.ids);

	if (!queue) return <QueueSkeleton label={LENDER_SECTION.loadingLabel} />;

	if (queue.ids.length === 0) {
		return (
			<EmptyQueue>
				<Subheading className="text-title text-balance">{LENDER_WORDS.NOTHING_TITLE}</Subheading>
				<div className="mt-3">
					<NoLendersExplanation />
				</div>
			</EmptyQueue>
		);
	}

	return queue.groups.map((group) => (
		<QueueGroup key={group.title} title={group.title}>
			{group.rows.map((row) => (
				<QueueItem
					key={row.userId}
					href={paths.adminLender(row.userId)}
					isOpened={row.userId === openedId}
					disc={<PersonDisc person={row.person} />}
					title={row.name}
					line={row.line}
					status={row.status}
				/>
			))}
		</QueueGroup>
	));
}

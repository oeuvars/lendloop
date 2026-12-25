"use client";

import { QueueGroup } from "@/components/ui/queue/queue-group";
import { QueueItem } from "@/components/ui/queue/queue-item";
import { QueueNote } from "@/components/ui/queue/queue-note";
import { ToolDisc } from "@/components/ui/tool/tool-disc";
import type { LoanQueue } from "@/lib/loans/types";
import type { Id } from "../../../convex/_generated/dataModel";

/** The groups of a list of loans, a row for each entry. */
export function LoanQueueList({
	queue,
	openedId,
	pathOf,
}: {
	queue: LoanQueue;
	openedId: string | null;
	pathOf: (loanId: Id<"loans">) => string;
}) {
	return queue.groups.map((group) => (
		<QueueGroup key={group.title} title={group.title}>
			{group.rows.map((row) => (
				<QueueItem
					key={row.loanIds[0]}
					href={pathOf(row.loanIds[0])}
					// A row can stand for several loans, and any of them can be the one that shows.
					isOpened={row.loanIds.some((loanId) => loanId === openedId)}
					disc={<ToolDisc tool={row.tool} />}
					title={row.tool.name}
					line={row.line}
					status={row.status}
					tone={row.tone}
				/>
			))}
			{group.note && <QueueNote>{group.note}</QueueNote>}
		</QueueGroup>
	));
}

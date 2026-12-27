import { Skeleton } from "../skeleton";
import { QUEUE_SKELETON } from "./constants";

/** Rows that stand where a list will be. `label` says what is loading and shows above them. */
export function QueueSkeleton({ label }: { label: string }) {
	return (
		<div data-slot="queue-skeleton" className="@container/list">
			<p role="status" className="px-6 pt-4 pb-2 text-small text-ink-muted">
				{label}
			</p>
			{QUEUE_SKELETON.ROWS.map(({ title, line }, row) => (
				<div
					key={row}
					aria-hidden="true"
					className="grid h-17 grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-3 px-6 list-narrow:gap-x-1.5 list-narrow:pr-4"
				>
					<span className="size-10 rounded-full bg-(--lift,var(--surface-raised)) opacity-70" />
					<div className="grid gap-2.25">
						<Skeleton className="h-3 max-w-full" style={{ width: title }} />
						<Skeleton className="h-2 max-w-full" style={{ width: line }} />
					</div>
					{/* Level with the first bar in a narrow list, where the status stands beside the name. */}
					<Skeleton className="h-2 w-16.25 list-narrow:-translate-y-2" />
				</div>
			))}
		</div>
	);
}

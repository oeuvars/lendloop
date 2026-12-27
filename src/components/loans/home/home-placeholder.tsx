import { Skeleton } from "@/components/ui/skeleton";
import { HOME_COUNTS, HOME_WORDS } from "./constants";
import { DayColumns } from "./day-columns";
import { FreeTodayPlaceholder } from "./free-today-placeholder";
import { HeadPlaceholder } from "./head-placeholder";

/** The shape of the day, still, while the loans are on their way. */
export function HomePlaceholder() {
	return (
		<DayColumns
			side={
				<div className="@container">
					<div aria-hidden="true" className="flex h-7.75 items-center">
						<Skeleton className="h-5 w-36" />
					</div>
					<FreeTodayPlaceholder />
				</div>
			}
		>
			<div role="status">
				<span className="sr-only">{HOME_WORDS.LOADING}</span>
			</div>
			<HeadPlaceholder />
			<div aria-hidden="true" className="@container mt-6 pane-wide:mt-9">
				<div className="grid gap-3 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-5">
					{Array.from(Array(HOME_COUNTS.PLACEHOLDER_CARDS).keys(), (card) => (
						<div key={card} className="min-h-72.5 rounded-panel bg-surface pane-wide:min-h-82.5" />
					))}
				</div>
				<div className="mt-9.5 mb-2.5 flex h-7.75 items-center">
					<Skeleton className="h-5 w-20" />
				</div>
				{Array.from(Array(HOME_COUNTS.PLACEHOLDER_ROWS).keys(), (row) => (
					<div
						key={row}
						className="grid min-h-18 grid-cols-[3rem_3.5rem_minmax(0,1fr)] items-center border-t pane-wide:grid-cols-[5.75rem_3.5rem_minmax(0,1fr)]"
					>
						<Skeleton className="h-5 w-8" />
						<Skeleton className="size-10 rounded-full" />
						<Skeleton className="h-4 w-2/3 max-w-72" />
					</div>
				))}
			</div>
		</DayColumns>
	);
}

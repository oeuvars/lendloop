import { Skeleton } from "@/components/ui/skeleton";
import { HOME_COUNTS, HOME_LAYOUT, HOME_WORDS } from "./constants";

/** Stands where the rows of free tools and the button under them will be. */
export function FreeTodayPlaceholder({
	isAnnounced = false,
}: {
	/** Set where nothing else says that something is loading. */
	isAnnounced?: boolean;
}) {
	return (
		<div data-slot="free-today-placeholder" role={isAnnounced ? "status" : undefined}>
			{isAnnounced && <span className="sr-only">{HOME_WORDS.LOADING_FREE}</span>}
			<div aria-hidden="true">
				<div className={HOME_LAYOUT.FREE_GRID}>
					{Array.from(Array(HOME_COUNTS.FREE_ROWS).keys(), (row) => (
						// The rule stands over the row and is not part of its height, as in the list.
						<div key={row} className="min-w-0 border-t">
							<div className="grid min-h-26 grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-4.5">
								<Skeleton className="h-19.5 w-26" />
								<div className="grid gap-2">
									<Skeleton className="h-4 w-32 max-w-full" />
									<Skeleton className="h-2.5 w-20 max-w-full" />
								</div>
							</div>
						</div>
					))}
				</div>
				<div className={HOME_LAYOUT.FREE_ACTION}>
					<Skeleton className="h-11 w-36 rounded-panel" />
				</div>
			</div>
		</div>
	);
}

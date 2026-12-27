import { Skeleton } from "@/components/ui/skeleton";
import { HOME_COUNTS, HOME_LAYOUT } from "./constants";

/** Stands where `AlsoFree` will be, with all its rows. */
export function AlsoFreePlaceholder() {
	return (
		<div aria-hidden="true" data-slot="also-free-placeholder" className={HOME_LAYOUT.ALSO_FREE_SECTION}>
			<div className="flex h-[1lh] items-center text-title">
				<Skeleton className="h-5 w-24" />
			</div>
			<div className="mt-5.5">
				{Array.from(Array(HOME_COUNTS.ALSO_FREE_ROWS).keys(), (row) => (
					<div key={row} className="border-t">
						<div className="grid min-h-23 grid-cols-[7rem_minmax(0,1fr)] items-center gap-4.5">
							<Skeleton className="h-18.5 w-26" />
							<div className="grid gap-2">
								<Skeleton className="h-4 w-32 max-w-full" />
								<Skeleton className="h-2.5 w-44 max-w-full" />
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}

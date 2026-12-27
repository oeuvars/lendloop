import { Skeleton } from "@/components/ui/skeleton";
import { HOME_WORDS } from "./constants";
import { HeadPlaceholder } from "./head-placeholder";

/** Stands where the offer will be while the free tools are on their way. */
export function OfferPlaceholder({ date }: { date: string }) {
	return (
		<div role="status">
			<span className="sr-only">{HOME_WORDS.LOADING_FREE}</span>
			<HeadPlaceholder date={date} />
			<Skeleton className="mt-4 h-50 w-full @min-[40rem]/pane:absolute @min-[40rem]/pane:top-10 @min-[40rem]/pane:right-[max(3.5rem,100%-122.5rem)] @min-[40rem]/pane:mt-0 @min-[40rem]/pane:h-68 @min-[40rem]/pane:w-[38cqi] @min-[64rem]/pane:h-87.5 @min-[64rem]/pane:w-[min(35rem,40cqi)]" />
			<div aria-hidden="true">
				<Skeleton className="mt-7 h-4 w-72 max-w-full" />
				<div className="mt-10 flex gap-2.5">
					<Skeleton className="h-11 w-44 rounded-panel" />
					<Skeleton className="h-11 w-36 rounded-panel" />
				</div>
			</div>
		</div>
	);
}

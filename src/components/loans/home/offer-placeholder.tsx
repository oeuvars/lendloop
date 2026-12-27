import { Skeleton } from "@/components/ui/skeleton";
import { HOME_LAYOUT, HOME_WORDS } from "./constants";
import { HeadPlaceholder } from "./head-placeholder";

/** Stands where the offer will be while the free tools are on their way. */
export function OfferPlaceholder({ date }: { date?: string }) {
	return (
		<div role="status">
			<span className="sr-only">{HOME_WORDS.LOADING_FREE}</span>
			<HeadPlaceholder date={date} />
			<Skeleton className={HOME_LAYOUT.OFFER_PICTURE} />
			<div aria-hidden="true">
				{/* The sentence takes one line in a wide pane and two in a narrower one. */}
				<div className={HOME_LAYOUT.OFFER_TEXT}>
					<div className="flex h-[1lh] items-center">
						<Skeleton className="h-4 w-full max-w-130" />
					</div>
					<div className="flex h-[1lh] items-center @min-[64rem]/pane:hidden">
						<Skeleton className="h-4 w-1/2" />
					</div>
				</div>
				<div className={HOME_LAYOUT.OFFER_BUTTONS}>
					<Skeleton className="h-11 w-44 rounded-panel" />
					<Skeleton className="h-11 w-36 rounded-panel" />
				</div>
			</div>
		</div>
	);
}

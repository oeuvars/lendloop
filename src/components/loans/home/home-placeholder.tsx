"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { HOME_WORDS } from "./constants";
import { DayColumns } from "./day-columns";
import { DayPlaceholder } from "./day-placeholder";
import { FreeTodayPlaceholder } from "./free-today-placeholder";
import { FullPane } from "./full-pane";
import { HeadPlaceholder } from "./head-placeholder";
import { OfferLayout } from "./offer-layout";
import { useHomeShape } from "./use-home-shape";

/** The shape Home last had, still, while the loans are on their way. */
export function HomePlaceholder() {
	const shape = useHomeShape();
	const status = (
		<div role="status">
			<span className="sr-only">{HOME_WORDS.LOADING}</span>
		</div>
	);

	// A prerender does not know the shape. It holds the head alone, which stands the same in both layouts, so
	// that the rest appears under it and nothing moves.
	if (!shape) {
		return (
			<FullPane>
				<div className="min-w-0 px-6 pt-3 pb-8 @min-[40rem]/pane:p-10">
					{status}
					<HeadPlaceholder />
				</div>
			</FullPane>
		);
	}

	if (shape.layout === "offer") return <OfferLayout free={undefined} />;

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
			{status}
			<HeadPlaceholder>
				{shape.hasLateLine && (
					<div className="mt-3 flex h-[1lh] items-center text-body">
						<Skeleton className="h-4 w-64 max-w-full" />
					</div>
				)}
			</HeadPlaceholder>
			<DayPlaceholder shape={shape} />
		</DayColumns>
	);
}

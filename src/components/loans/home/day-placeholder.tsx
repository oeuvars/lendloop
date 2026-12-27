import { classNames } from "@/components/ui/class-names";
import { Skeleton } from "@/components/ui/skeleton";
import { HOME_LAYOUT } from "./constants";
import type { HomeShape } from "./types";

/** The request cards and the rows under "Next", as many as Home last showed. */
export function DayPlaceholder({ shape }: { shape: Extract<HomeShape, { layout: "day" }> }) {
	const { cardCount, rowButtons, hasMoreRequests } = shape;

	return (
		<div aria-hidden="true" className="@container mt-6 pane-wide:mt-9">
			{cardCount > 0 && (
				<div className={HOME_LAYOUT.CARD_GRID}>
					{Array.from(Array(cardCount).keys(), (card) => (
						<div
							key={card}
							className={classNames(
								"min-h-72.5 rounded-panel bg-surface pane-wide:min-h-82.5",
								// A single card, and the last of an odd number, takes the whole row.
								card === cardCount - 1 && card % 2 === 0 && "@min-[40rem]:col-span-2",
							)}
						/>
					))}
				</div>
			)}
			{hasMoreRequests && (
				<div className="mt-4 flex h-[1lh] items-center text-body">
					<Skeleton className="h-4 w-40" />
				</div>
			)}
			{rowButtons.length > 0 && (
				<>
					<div className={classNames("mb-2.5 flex h-7.75 items-center", cardCount > 0 && "mt-9.5")}>
						<Skeleton className="h-5 w-20" />
					</div>
					{rowButtons.map((hasButton, row) => (
						<div key={row} className={HOME_LAYOUT.NEXT_ROW}>
							<Skeleton className="h-5 w-8" />
							<Skeleton className="size-10 rounded-full" />
							<Skeleton className="h-4 w-2/3 max-w-72" />
							{hasButton && (
								<Skeleton className="col-start-3 mt-2 h-8 w-32 rounded-panel pane-wide:col-start-4 pane-wide:mt-0" />
							)}
						</div>
					))}
				</>
			)}
		</div>
	);
}

import { classNames } from "@/components/ui/class-names";
import { TextLink } from "@/components/ui/text-link";
import type { ToolRequests } from "@/lib/loans/home/types";
import { APP_ROUTES } from "@/lib/routes/constants";
import { HOME_WORDS } from "./constants";
import { RequestCard } from "./request-card";

/** The requests to answer, a card to each tool, and the way to those that have none. */
export function RequestCards({
	cards,
	otherRequestCount,
}: {
	cards: ToolRequests[];
	otherRequestCount: number;
}) {
	return (
		<div className="@container">
			<ul className="grid gap-3 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-5">
				{cards.map((card, index) => {
					// A single card, and the last of an odd number, takes the whole row.
					const spansRow = index === cards.length - 1 && index % 2 === 0;

					return (
						<li
							key={card.tool.toolId}
							className={classNames("grid min-w-0", spansRow && "@min-[40rem]:col-span-2")}
						>
							<RequestCard card={card} spansRow={spansRow} />
						</li>
					);
				})}
			</ul>
			{otherRequestCount > 0 && (
				<p className="mt-4 text-body">
					<TextLink href={APP_ROUTES.INCOMING}>
						{otherRequestCount === 1 ? HOME_WORDS.MORE_REQUEST : `See ${otherRequestCount} more requests`}
					</TextLink>
				</p>
			)}
		</div>
	);
}

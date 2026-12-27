"use client";

import { useReportEmptyList } from "@/components/shell/empty-list";
import { useDates } from "@/components/shell/use-dates";
import { useOpenedId } from "@/components/shell/use-opened-id";
import { EmptyQueue } from "@/components/ui/queue/empty-queue";
import { QueueGroup } from "@/components/ui/queue/queue-group";
import { QueueItem } from "@/components/ui/queue/queue-item";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { DraftDisc, ToolDisc } from "@/components/ui/tool/tool-disc";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import { toolFacts } from "@/lib/tool-facts";
import { tools } from "@/lib/tools";
import { LISTING_DRAFTS, LISTING_SECTION } from "./constants";
import { useListingDrafts } from "./listing-drafts-provider";
import { NothingListed } from "./nothing-listed";
import { useListings } from "./use-listings";

/** The list of the section: a listing that is being written, the listed ones, then the removed ones. */
export function ListingList() {
	const data = useListings();
	const dates = useDates();
	const drafts = useListingDrafts();
	const queue = data && tools.queueOf(data.listings);
	const openedId = useOpenedId(queue?.ids);
	const newDraft = drafts.draftOf(LISTING_DRAFTS.NEW_KEY);
	const isWritingNew = openedId === LISTING_DRAFTS.NEW_KEY;
	const hasNew = isWritingNew || newDraft !== undefined;
	useReportEmptyList(queue !== undefined && queue.ids.length === 0 && !hasNew);

	if (!data || !queue) return <QueueSkeleton label={LISTING_SECTION.loadingLabel} />;

	return (
		<>
			{hasNew && (
				<QueueGroup title="New">
					<QueueItem
						href={APP_ROUTES.LISTING_NEW}
						isOpened={isWritingNew}
						disc={<DraftDisc photo={newDraft?.photo} />}
						title={newDraft?.name.trim() || "New tool"}
						line="Only you see it"
						status="Not listed"
					/>
				</QueueGroup>
			)}
			{queue.groups.map((group) => (
				<QueueGroup key={group.title} title={group.title}>
					{group.listings.map((listing) => {
						const { status } = tools.standingOf(listing, { loans: data.loans, dates });

						return (
							<QueueItem
								key={listing.toolId}
								href={paths.listing(listing.toolId)}
								isOpened={listing.toolId === openedId}
								disc={<ToolDisc tool={listing} />}
								title={listing.name}
								line={toolFacts.summaryOf(listing)}
								status={status?.label}
								tone={status?.tone}
							/>
						);
					})}
				</QueueGroup>
			))}
			{queue.ids.length === 0 && !hasNew && (
				<EmptyQueue>
					<NothingListed hasHeadingAbove />
				</EmptyQueue>
			)}
		</>
	);
}

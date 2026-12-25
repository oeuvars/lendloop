"use client";

import { useOpenedId } from "@/components/shell/use-opened-id";
import { PagedQueue } from "@/components/ui/queue/paged-queue";
import { QueueGroup } from "@/components/ui/queue/queue-group";
import { QueueItem } from "@/components/ui/queue/queue-item";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { ToolDisc } from "@/components/ui/tool/tool-disc";
import { listingReport } from "@/lib/listing-report";
import { paths } from "@/lib/routes";
import { LISTING_SECTION } from "./constants";
import { NothingListedQueue } from "./nothing-listed";
import { useListings } from "./use-listings";

/** The list of the section: every listed tool. */
export function ListingList() {
	const { tools, status, ids, isNothingListed, loadMore } = useListings();
	const openedId = useOpenedId(ids);

	if (status === "LoadingFirstPage") return <QueueSkeleton label={LISTING_SECTION.loadingLabel} />;

	return (
		<PagedQueue status={status} onLoadMore={loadMore}>
			{isNothingListed && <NothingListedQueue />}
			{tools.length > 0 && (
				<QueueGroup title="Newest first">
					{tools.map((tool) => (
						<QueueItem
							key={tool.toolId}
							href={paths.adminListing(tool.toolId)}
							isOpened={tool.toolId === openedId}
							disc={<ToolDisc tool={tool} />}
							title={tool.name}
							{...listingReport.row(tool)}
						/>
					))}
				</QueueGroup>
			)}
		</PagedQueue>
	);
}

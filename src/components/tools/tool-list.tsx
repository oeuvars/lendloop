"use client";

import { usePaginatedQuery, useQuery } from "convex/react";
import { useLayoutEffect } from "react";
import { useDates } from "@/components/shell/use-dates";
import { useOpenedId } from "@/components/shell/use-opened-id";
import { EmptyQueue } from "@/components/ui/queue/empty-queue";
import { PagedQueue } from "@/components/ui/queue/paged-queue";
import { QueueGroup } from "@/components/ui/queue/queue-group";
import { QueueItem } from "@/components/ui/queue/queue-item";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { ToolDisc } from "@/components/ui/tool/tool-disc";
import { booking } from "@/lib/booking";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { neighborNames } from "@/lib/neighbors";
import { paths } from "@/lib/routes";
import { TOOL_BROWSE } from "@/lib/tools/constants";
import { api } from "../../../convex/_generated/api";
import type { ToolCategory } from "../../../shared/types";
import { TOOL_SECTION } from "./constants";
import { useListedTools } from "./listed-tools";
import { NothingListed } from "./nothing-listed";
import { useCategory } from "./use-category";

/** The listed tools of one category, or of all of them, a page at a time. */
function CategoryList({ category }: { category?: ToolCategory }) {
	const { results, status, loadMore } = usePaginatedQuery(api.tools.list, category ? { category } : {}, {
		initialNumItems: TOOL_BROWSE.PAGE_SIZE,
	});
	// Rows wait for the person's loans, so that no status changes its word after a moment.
	const loans = useQuery(api.loans.mine);
	const dates = useDates();
	const { listed, hold } = useListedTools();
	const openedId = useOpenedId(listed?.map((tool) => tool.toolId));
	const isAwaitingRows = status === "LoadingFirstPage";

	useLayoutEffect(() => {
		hold(isAwaitingRows ? undefined : results);
	}, [hold, results, isAwaitingRows]);

	if (isAwaitingRows || !loans) return <QueueSkeleton label={TOOL_SECTION.loadingLabel} />;

	if (status === "Exhausted" && results.length === 0) {
		return (
			<EmptyQueue>
				<NothingListed category={category} hasHeadingAbove />
			</EmptyQueue>
		);
	}

	return (
		<PagedQueue status={status} onLoadMore={() => loadMore(TOOL_BROWSE.PAGE_SIZE)}>
			<QueueGroup title="Newest first">
				{results.map((tool) => (
					<QueueItem
						key={tool.toolId}
						href={paths.tool(tool.toolId, { category })}
						isOpened={tool.toolId === openedId}
						disc={<ToolDisc tool={tool} />}
						title={tool.name}
						line={`${CATEGORY_DISPLAY.NAMES[tool.category]}, ${
							tool.isOwn ? "your tool" : neighborNames.describe(tool.lender)
						}`}
						{...booking.availabilityOf({ tool, loans, dates })}
					/>
				))}
			</QueueGroup>
		</PagedQueue>
	);
}

/** The list of the Tools section. */
export function ToolList() {
	const category = useCategory();

	// Keyed, so that leaving a category starts over.
	return <CategoryList key={category ?? TOOL_BROWSE.ALL_LABEL} category={category} />;
}

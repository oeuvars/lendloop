"use client";

import { useState } from "react";
import { PagedQueue } from "@/components/ui/queue/paged-queue";
import { QueueGroup } from "@/components/ui/queue/queue-group";
import { QueueItem } from "@/components/ui/queue/queue-item";
import { ToolDisc } from "@/components/ui/tool/tool-disc";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { SAMPLE_TOOLS, SIMULATION } from "./constants";
import { pause } from "./pause";

/** A list with more rows than it shows, which arrive a few at a time. */
export function PagedRows() {
	const tools = [...SAMPLE_TOOLS.PICTURED, ...SAMPLE_TOOLS.DRAWN];
	const [shownCount, setShownCount] = useState<number>(SIMULATION.ROWS_PER_PRESS);
	const [isLoading, setIsLoading] = useState(false);
	const restingStatus = shownCount < tools.length ? "CanLoadMore" : "Exhausted";

	async function loadMore() {
		setIsLoading(true);
		await pause();
		setShownCount((count) => count + SIMULATION.ROWS_PER_PRESS);
		setIsLoading(false);
	}

	return (
		<PagedQueue status={isLoading ? "LoadingMore" : restingStatus} onLoadMore={() => void loadMore()}>
			<QueueGroup title="Newest first">
				{tools.slice(0, shownCount).map((tool) => (
					<QueueItem
						key={tool.name}
						href={`/tools/${encodeURIComponent(tool.name)}`}
						disc={<ToolDisc tool={tool} />}
						title={tool.name}
						line={CATEGORY_DISPLAY.NAMES[tool.category]}
					/>
				))}
			</QueueGroup>
		</PagedQueue>
	);
}

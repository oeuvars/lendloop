"use client";

import { useOpenedId } from "@/components/shell/use-opened-id";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { useListedTools } from "./listed-tools";
import { NothingListed } from "./nothing-listed";
import { ToolBoundary } from "./tool-boundary";
import { ToolPane } from "./tool-pane";
import { useCategory } from "./use-category";

/** What shows beside the list, the same component for the section's address and for a tool's. */
export function OpenedTool() {
	const category = useCategory();
	const { listed } = useListedTools();
	const openedId = useOpenedId(listed?.map((tool) => tool.toolId));

	if (openedId === null) {
		if (listed?.length !== 0) return <DetailSkeleton />;

		return (
			<EmptyPane>
				<NothingListed category={category} />
			</EmptyPane>
		);
	}

	return (
		<ToolBoundary key={openedId} toolId={openedId}>
			<ToolPane toolId={openedId} row={listed?.find((tool) => tool.toolId === openedId)} />
		</ToolBoundary>
	);
}

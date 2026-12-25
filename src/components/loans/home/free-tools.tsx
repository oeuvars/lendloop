"use client";

import { usePaginatedQuery } from "convex/react";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import { Queue } from "@/components/ui/queue/queue";
import { QueueItem } from "@/components/ui/queue/queue-item";
import { ToolDisc } from "@/components/ui/tool/tool-disc";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { neighborNames } from "@/lib/neighbors";
import { paths } from "@/lib/routes";
import { TOOL_BROWSE } from "@/lib/tools/constants";
import { api } from "../../../../convex/_generated/api";
import { FIRST_DAY } from "../constants";

/** A few tools the person could borrow today. */
export function FreeTools() {
	const { results, status } = usePaginatedQuery(api.tools.list, {}, { initialNumItems: TOOL_BROWSE.PAGE_SIZE });

	// As high as the rows of `FIRST_DAY.TOOL_COUNT` tools, so the button under them does not jump.
	if (status === "LoadingFirstPage") return <div className="mt-4 h-68" />;

	const free = results.filter((tool) => !tool.isOnLoan && !tool.isOwn).slice(0, FIRST_DAY.TOOL_COUNT);
	if (free.length === 0) return null;

	const { label, tone } = STATUS_DISPLAY.TOOL.available;

	return (
		<Queue label="Tools free today" className="-mx-6 mt-4">
			{free.map((tool) => (
				<QueueItem
					key={tool.toolId}
					href={paths.tool(tool.toolId)}
					disc={<ToolDisc tool={tool} />}
					title={tool.name}
					line={`${CATEGORY_DISPLAY.NAMES[tool.category]}, ${neighborNames.describe(tool.lender)}`}
					status={label}
					tone={tone}
				/>
			))}
		</Queue>
	);
}

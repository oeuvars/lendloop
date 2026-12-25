"use client";

import { useQuery } from "convex/react";
import { OpenedTitle } from "@/components/shell/opened-title";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { neighborNames } from "@/lib/neighbors";
import { toolFacts } from "@/lib/tool-facts";
import { api } from "../../../convex/_generated/api";
import type { ToolSummary } from "../../../shared/types";
import { BookingSection } from "./booking-section";

function describeLender({ isOwn, lender }: ToolSummary) {
	return isOwn ? "Your tool" : `From ${neighborNames.describeLender(lender)}`;
}

/**
 * One tool and the way to ask for it. Until the server has answered, `row`, what the list holds of the
 * tool, draws the header.
 */
export function ToolPane({ toolId, row }: { toolId: string; row?: ToolSummary }) {
	const detail = useQuery(api.tools.detail, { toolId });
	const tool = detail ?? row;

	if (!tool) return <DetailSkeleton />;

	const noDescription = tool.isOwn
		? "You have not added a description."
		: "The lender has not added a description.";

	return (
		<>
			<OpenedTitle id={toolId}>{tool.name}</OpenedTitle>
			<ToolHeader
				tool={tool}
				specifications={[...toolFacts.of(tool), describeLender(tool)]}
				description={tool.description || noDescription}
				className="pane-wide:pb-10"
			/>
			<BookingSection tool={tool} bookedRanges={detail?.bookedRanges} />
		</>
	);
}

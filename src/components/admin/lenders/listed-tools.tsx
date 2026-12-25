"use client";

import { useQuery } from "convex/react";
import { ToolEntries, ToolEntry, ToolEntrySkeleton } from "@/components/ui/detail/tool-entries";
import { lenderRoll } from "@/lib/lender-roll";
import { LENDER_WORDS } from "@/lib/lender-roll/constants";
import { api } from "../../../../convex/_generated/api";
import type { LenderAccount } from "../../../../shared/types";

/** What a lender lists now, newest first. `listingCount` sizes the placeholder while the tools load. */
export function ListedTools({
	userId,
	name,
	listingCount,
}: Pick<LenderAccount, "userId" | "listingCount"> & { name: string }) {
	const tools = useQuery(api.admin.listedBy, { userId });
	const count = tools ? tools.length : listingCount;

	if (count === 0) return <p>{lenderRoll.describeNoTools(name)}</p>;

	return (
		// The negative margin brings the list close under the title of its section.
		<div className="-mt-2 pane-wide:-mt-4">
			{tools ? (
				<ToolEntries>
					{tools.map((tool) => (
						<ToolEntry key={tool.toolId} tool={tool} {...lenderRoll.describeTool(tool)} />
					))}
				</ToolEntries>
			) : (
				<div role="status">
					<span className="sr-only">{LENDER_WORDS.LOADING_TOOLS}</span>
					<ToolEntries aria-hidden="true">
						{Array.from(Array(count).keys(), (entry) => (
							<ToolEntrySkeleton key={entry} />
						))}
					</ToolEntries>
				</div>
			)}
		</div>
	);
}

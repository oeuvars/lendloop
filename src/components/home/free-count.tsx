"use client";

import { VoltLabel } from "@/components/ui/volt-label";
import { countFree } from "./catalog-summary";
import { useListedTools } from "./listed-tools";

/** How many tools are free today. Nothing when the list could not be read. */
export function FreeCount() {
	const tools = useListedTools();
	if (!tools) return null;

	return (
		<p className="text-display-1">
			<VoltLabel unit="free today" className="whitespace-nowrap">
				{countFree(tools)}
			</VoltLabel>
		</p>
	);
}

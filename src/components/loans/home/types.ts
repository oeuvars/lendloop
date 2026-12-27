import type { ToolSummary } from "../../../../shared/types";

/** What Home knows of the tools a person can borrow today. Undefined stands for a list still on its way. */
export interface FreeToday {
	/** In the order of the day. */
	tools: ToolSummary[];
	/** Whether the list was read to its end, so that the length of `tools` is the count. */
	isComplete: boolean;
	/** Whether another person has listed a tool at all, free or not. */
	hasNeighborTools: boolean;
}

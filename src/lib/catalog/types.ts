/** A group of tools as the public page shows it: no owner or borrower details. */
export interface ToolCategory {
	slug: string;
	name: string;
	tools: ListedTool[];
}

/** A tool as the public page shows it, without its owner or borrower. */
export interface ListedTool {
	name: string;
	/** True while a neighbor has it. */
	isOnLoan: boolean;
}

/**
 * Fixed words of the table of loans.
 */
export const LOAN_TABLE = {
	/** Heads the column of tools. */
	TOOL: "Tool",
	/** Heads the column of borrowers, and names the borrower where the columns are stacked. */
	BORROWER: "Borrower",
	/** Heads the column of lenders, and names the lender where the columns are stacked. */
	LENDER: "Lender",
	/** Heads the column of days. */
	DATES: "Dates",
	/** Heads the column of statuses. */
	STATUS: "Status",
	/** Heads the column of messages. */
	MESSAGES: "Last message",
	/** Opens the accessible name of the button that shows the messages before the last one. */
	EARLIER_MESSAGES: "Earlier messages",
	/** Stands where a loan has no message. */
	NO_MESSAGES: "No message yet",
} as const;

/**
 * Classes that a `LoanLine` and its placeholder share. Under 56rem of pane a line is a block.
 */
export const LOAN_LINE_LAYOUT = {
	/** The whole line. */
	ROW: "border-b py-2.25 @max-[56rem]/pane:relative @max-[56rem]/pane:grid @max-[56rem]/pane:grid-cols-[minmax(0,1fr)_auto] @max-[56rem]/pane:content-start @max-[56rem]/pane:items-baseline @max-[56rem]/pane:gap-x-3 @max-[56rem]/pane:py-3 @max-[56rem]/pane:pl-13 @min-[56rem]/pane:col-span-full @min-[56rem]/pane:grid @min-[56rem]/pane:min-h-16.25 @min-[56rem]/pane:grid-cols-subgrid @min-[56rem]/pane:items-start",

	/** The cell of the tool. */
	TOOL: "flex min-w-0 items-center gap-3 @min-[56rem]/pane:min-h-11.5",

	/** The disc, which hangs in the margin of a stacked line. */
	DISC: "@max-[56rem]/pane:absolute @max-[56rem]/pane:top-3 @max-[56rem]/pane:left-0",

	/** The cell of the borrower or the lender. */
	PARTY:
		"min-w-0 @max-[56rem]/pane:col-span-full @max-[56rem]/pane:grid @max-[56rem]/pane:grid-cols-[4.5rem_minmax(0,1fr)] @max-[56rem]/pane:items-baseline @max-[56rem]/pane:gap-x-3 @min-[56rem]/pane:pt-px",

	/** Where the borrower stands in a stacked line. */
	BORROWER: "@max-[56rem]/pane:row-start-3 @max-[56rem]/pane:mt-3",

	/** Where the lender stands in a stacked line. */
	LENDER: "@max-[56rem]/pane:row-start-4 @max-[56rem]/pane:mt-2",

	/** The cell of the dates. */
	DATES: "text-data @max-[56rem]/pane:col-span-full @max-[56rem]/pane:row-start-2 @min-[56rem]/pane:pt-3.5",

	/** The cell of the status. */
	STATUS:
		"text-data @max-[56rem]/pane:col-start-2 @max-[56rem]/pane:row-start-1 @max-[56rem]/pane:justify-self-end @min-[56rem]/pane:pt-3.5",

	/** The cell of the messages. */
	MESSAGES:
		"flex min-w-0 items-start gap-3 text-small text-ink-muted @max-[56rem]/pane:col-span-full @max-[56rem]/pane:row-start-5 @max-[56rem]/pane:mt-3 @min-[56rem]/pane:pt-3 max-[22.5rem]:gap-1.5",
} as const;

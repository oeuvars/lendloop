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

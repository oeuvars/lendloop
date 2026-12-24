/**
 * Accessible names and texts the test drives the app by.
 */
export const APP_NAMES = {
	/** Heading of the tools page, shown once the person's account is ready. */
	TOOLS_HEADING: "Tools",

	/** Opens the new listing form on the listings page. */
	OPEN_LISTING_FORM_BUTTON: "List a tool",

	/** Label of the tool name input. */
	NAME_FIELD: "Tool name",

	/** Label of the category menu. */
	CATEGORY_FIELD: "Category",

	/** Category the test picks. */
	CATEGORY_OPTION: "Power tools",

	/** Label of the condition menu. */
	CONDITION_FIELD: "Condition",

	/** Condition the test picks. */
	CONDITION_OPTION: "Good",

	/** Label of the description input. */
	DESCRIPTION_FIELD: "Description",

	/** Submits the new listing. */
	SAVE_LISTING_BUTTON: "List tool",

	/** Submits a borrow request from a tool's page. */
	SEND_REQUEST_BUTTON: "Request to borrow",

	/** Replaces the request form once Convex has the request. */
	REQUEST_SENT_NOTICE: "You have asked to borrow this",

	/** Approves a request on the incoming page. */
	APPROVE_BUTTON: "Approve",

	/** Closes a loan on the incoming page. */
	MARK_RETURNED_BUTTON: "Mark returned",
} as const;

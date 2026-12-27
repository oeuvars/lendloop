/**
 * Accessible names the test finds the app's controls and headings by.
 */
export const APP_NAMES = {
	/** Opens the account menu at the foot of the sidebar. It shows once the person's account exists. */
	ACCOUNT_BUTTON: /^Account of /,

	/** Opens the new-listing form for the chosen category from an empty My listings page. */
	NEW_LISTING_LINK: "List a tool in Power tools",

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

	/** Asks for the chosen days of an opened tool. */
	SEND_REQUEST_BUTTON: "Request to borrow",

	/** Heads the booking section of a tool once the person's request waits for an answer. */
	REQUEST_SENT_HEADING: /^You asked for /,

	/** Approves a request on the incoming page. The borrower's first name ends it. */
	APPROVE_BUTTON: /^Approve /,

	/** Closes an approved loan. On Home the tool and the borrower end the name. */
	MARK_RETURNED_BUTTON: "Mark returned",
} as const;

/**
 * Query parameters of the sign-in page's address.
 */
export const SIGN_IN_QUERY = {
	/** Where Clerk sends the person once they are signed in. */
	RETURN_ADDRESS: "redirect_url",
} as const;

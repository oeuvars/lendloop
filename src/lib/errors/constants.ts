import type { ErrorCode } from "../../../shared/types";

/**
 * What a person is told when something fails. The toast and the field put "Error:" in front.
 */
export const ERROR_MESSAGES = {
	/** One sentence for each code the server can refuse with. */
	BY_CODE: {
		/** No session, or no account for it yet. */
		UNAUTHENTICATED: "You are not signed in. Sign in and try again.",

		/** The action belongs to someone else, or to an admin. */
		FORBIDDEN: "Your account is not allowed to do that. Ask the tool’s owner or an admin.",

		/** The tool or request is gone, or was never visible to this person. */
		NOT_FOUND: "That tool or request is no longer available. Go back to the list and choose another.",

		/** A field or a date failed the server's checks. */
		INVALID_INPUT: "Some details were not accepted. Check what you entered and try again.",

		/** The current state of a loan or listing does not allow the action. */
		INVALID_TRANSITION: "The status has changed, so that is no longer possible. Check the current status.",

		/** An approved loan already covers part of the range. */
		DATES_UNAVAILABLE: "Those dates are already booked for another loan.",

		/** Covers open requests, a repeat request for one tool, and both hourly rate limits. */
		LIMIT_REACHED: "You have reached a limit. Check what you already have open, or wait and try again.",
	} satisfies Record<ErrorCode, string>,

	/** What a borrower reads instead, where only they can act on the reason. */
	FOR_BORROWER: {
		/** They picked the dates, so they can pick others. */
		DATES_UNAVAILABLE: "Those dates are already booked. Choose different dates.",
	} satisfies Partial<Record<ErrorCode, string>>,

	/** Anything that is not a refusal from the server. */
	OTHER: "Something went wrong. Check your connection and try again.",
} as const;

import { LOAN_POLICY } from "../../../shared/constants";
import type { DateProblem } from "./types";

/**
 * Words around the dates of a request.
 */
export const REQUEST_DATES = {
	/** Says the limits before any date is chosen. */
	HINT:
		`Up to ${LOAN_POLICY.MAX_RANGE_DAYS} days, ` +
		`starting within the next ${LOAN_POLICY.MAX_LEAD_DAYS} days.`,

	/** Why the chosen dates cannot be sent. */
	PROBLEMS: {
		missing: "Choose your dates.",
		passed: "Those dates have passed. Choose different dates.",
		booked: "Those dates are now booked. Choose different dates.",
	} satisfies Record<DateProblem, string>,
} as const;

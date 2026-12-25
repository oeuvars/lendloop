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

	/** The limit on the length alone, where `HINT` has no room. */
	SHORT_HINT: `Up to ${LOAN_POLICY.MAX_RANGE_DAYS} days`,

	/** Why the chosen dates cannot be sent. */
	PROBLEMS: {
		missing: "Choose your dates.",
		passed: "Those dates have passed. Choose different dates.",
		booked: "Those dates are now booked. Choose different dates.",
	} satisfies Record<DateProblem, string>,
} as const;

/**
 * How a tool's calendar is cut into pages of weeks.
 */
export const WEEK_PAGES = {
	/** Weeks on one page. */
	WEEKS: 5,

	/** The weekday a week starts on, as `Date.getDay` counts, where Sunday is 0. */
	FIRST_WEEKDAY: 1,
} as const;

/**
 * Words on the bars of a tool's calendar.
 */
export const BAR_WORDS = {
	/** Days lent to somebody who is not named. */
	BOOKED: "Booked",

	/** Days of the person's own loan, request or choice. */
	OWN: "You",
} as const;

/**
 * Words of a row's status that no loan status and no tool status has.
 */
export const ROW_STATUS_WORDS = {
	/** The person's own loan on the tool is out. */
	HELD: "You have it",

	/** Comes before the day a tool that is out is due. */
	BACK: "Back",
} as const;

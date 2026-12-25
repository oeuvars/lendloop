import { COMMUNITY } from "../../../shared/constants";

/**
 * How the shared time moves.
 */
export const CLOCK = {
	/** Length of one step of the shared time (in milliseconds). */
	TICK_MS: 60_000,
} as const;

/**
 * How a moment is read as a date on the community's calendar.
 */
export const COMMUNITY_DATE = {
	/** Locale of the formatter. Only its numbers are read, part by part. */
	LOCALE: "en-GB",

	/** Year, month, and day in the community's time zone. */
	FORMAT: { timeZone: COMMUNITY.TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" },
} as const;

/**
 * How a moment is read as a time of day in the community.
 */
export const COMMUNITY_TIME = {
	/** Locale of the formatter, which writes hours and minutes with a colon. */
	LOCALE: "en-GB",

	/** Hours from 00 to 23 and minutes, in the community's time zone. */
	FORMAT: { timeZone: COMMUNITY.TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" },
} as const;

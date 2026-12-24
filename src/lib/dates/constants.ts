/**
 * How a range of lending days is written.
 */
export const RANGE_WORDS = {
	/** Locale of the month names. Its short names are all three letters, where `en-GB` writes "Sept". */
	MONTH_LOCALE: "en-US",

	/** Shape of a month name. */
	MONTH_FORMAT: { month: "short" },

	/** Stands between the first and the last day. */
	SEPARATOR: "to",
} as const;

/**
 * How long ago a moment was, in words.
 */
export const AGE_WORDS = {
	/** Said for anything under a minute old, and for a moment the local clock has not reached. */
	NOW: "just now",

	/** Follows a count and its unit. */
	SUFFIX: "ago",

	/** Units from the largest down, each with its length in milliseconds. */
	UNITS: [
		{ one: "day", many: "days", lengthMs: 24 * 60 * 60 * 1000 },
		{ one: "hour", many: "hours", lengthMs: 60 * 60 * 1000 },
		{ one: "minute", many: "minutes", lengthMs: 60 * 1000 },
	],
} as const;

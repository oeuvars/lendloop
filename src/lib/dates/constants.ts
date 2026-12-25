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

/**
 * The words around the dates and moments a `DateWriter` writes.
 */
export const DATE_WORDS = {
	/**
	 * Stands between the parts of one date, such as a day and its month. It does not break, so that a line
	 * never ends inside a date.
	 */
	SPACE: "\u00a0",

	/** The community's current day. */
	TODAY: "Today",

	/** The day after today. Only a deadline names it, always inside a sentence. */
	TOMORROW: "tomorrow",

	/** The day before today. */
	YESTERDAY: "Yesterday",

	/** Follows a count of calendar days. */
	DAYS_AGO: "days ago",

	/** Follows a length of one day. */
	DAY_ONE: "day",

	/** Follows any other length. */
	DAY_MANY: "days",

	/** Stands between the two days of a two-day range, and before the last day of a list. */
	AND: "and",
} as const;

/**
 * When a date needs more or fewer words, counted in calendar days from today.
 */
export const DATE_DISTANCES = {
	/** A day further away than this, either way, is written with its year. */
	UNDATED_DAYS: 180,

	/** A deadline this close is named by its weekday. A week ahead would share today's name. */
	WEEKDAY_DAYS: 6,
} as const;

/**
 * How month and weekday names are read off a calendar day. The day is read as UTC midnight and
 * written in UTC, so the reader's time zone never takes part.
 */
export const CALENDAR_NAMES = {
	/** Locale of the names. */
	LOCALE: RANGE_WORDS.MONTH_LOCALE,

	/** "Jan". */
	SHORT_MONTH: { month: "short", timeZone: "UTC" },

	/** "January". */
	LONG_MONTH: { month: "long", timeZone: "UTC" },

	/** "Sun". */
	SHORT_WEEKDAY: { weekday: "short", timeZone: "UTC" },

	/** "Sunday". */
	LONG_WEEKDAY: { weekday: "long", timeZone: "UTC" },
} as const;

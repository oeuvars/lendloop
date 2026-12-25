/**
 * Which days a strip shows when the caller does not say.
 */
export const STRIP_DAYS = {
	/** Days of a row for a short loan. */
	WEEK: 7,

	/** Days of a row for a longer one, shown as two weeks where one row does not fit. */
	FORTNIGHT: 14,

	/** Days shown before the last one when the loans are longer than a fortnight, so their end is in view. */
	BEFORE_LAST: 12,
} as const;

/**
 * Measures of a row in a strip that explains a loan (in pixels).
 */
export const STRIP_ROW = {
	/** Top of the first line of bars under seven days. */
	FIRST_LINE_TOP: 56,

	/** Top of the first line of bars under fourteen days, whose day numbers are smaller. */
	DENSE_FIRST_LINE_TOP: 52,

	/** From the top of one line to the top of the next. */
	LINE_STEP: 46,

	/** Height with no bar to draw. */
	EMPTY_HEIGHT: 156,

	/** Height with one line. */
	ONE_LINE_HEIGHT: 124,

	/** Height with two lines. Each further line adds `LINE_STEP`. */
	TWO_LINE_HEIGHT: 156,

	/** Top of the hatch over days that two requests share. */
	HATCH_TOP: 44,
} as const;

/**
 * Measures of a row stacked with others into weeks (in pixels).
 */
export const WEEK_ROW = {
	/** Top of the first line of bars. */
	FIRST_LINE_TOP: 40,

	/** From the top of one line to the top of the next. */
	LINE_STEP: 32,

	/** Height with one line or none. Each further line adds `LINE_STEP`. */
	HEIGHT: 78,

	/** Top of the hatch over days that two requests share. */
	HATCH_TOP: 32,
} as const;

/**
 * The row of notes under the bars.
 */
export const NOTE_ROW = {
	/** Space above its words, on top of the line it takes (in pixels). */
	INSET: 14,

	/** Days without a note that its label needs beside it. */
	LABEL_DAYS: 2,
} as const;

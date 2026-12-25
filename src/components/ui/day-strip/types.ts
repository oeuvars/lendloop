import type { DateRange } from "../../../../shared/types";

/**
 * What a bar says about its loan, which sets its look. An unanswered request is `asks` on both sides.
 * No frame of the design uses `waiting`.
 */
export type LoanBarState = "out" | "late" | "asks" | "approved" | "waiting" | "booked";

/** How many days a row shows. */
export type DayCount = 7 | 14;

/** A row of a strip that explains a loan, or one of the shorter rows stacked into weeks. */
export type RowLayout = "strip" | "week";

/**
 * One stretch of days to draw across a row. Both dates are `YYYY-MM-DD` and inclusive. A `late` bar
 * joins the bar that ends the day before it starts, and `loanBars` makes both.
 */
export interface StripBar extends DateRange {
	/** Unique among the bars of one row. */
	id: string;
	state: LoanBarState;
	/** Who or what the days belong to. */
	label?: string;
	/** A short remark at the right end, dropped when the bar is too short for it. */
	note?: string;
}

/** A word under one day, such as a message that went out. */
export interface StripNote {
	date: string;
	text: string;
	/** Set for something that has not happened yet. */
	isQuiet?: boolean;
}

/** The row of words under the bars. */
export interface StripNotes {
	/** Names the row. */
	label: string;
	/** At most one note per day, so join two that fall on the same day into one text. */
	days: StripNote[];
	/** The same facts in sentences, shown where the row does not fit. A line break between two is kept. */
	summary: string;
}

/** Where one bar stands on the days shown. */
export interface PlacedBar {
	bar: StripBar;
	/** Index of the first day it covers among the days shown. */
	column: number;
	/** How many of the days shown it covers. */
	span: number;
	/** Index of its line, from the top. */
	line: number;
	/** Distance from the top of the row (in pixels). */
	top: number;
	/** The loan goes on to the left: cut at the first day, or joined to the bar before. */
	continuesBefore: boolean;
	/** The loan goes on to the right: cut at the last day, or joined to the bar after. */
	continuesAfter: boolean;
	/** Another loan ends on the same line the day before this one starts. */
	meetsPrevious: boolean;
}

/** Where one note stands on the days shown. */
export interface PlacedNote {
	note: StripNote;
	column: number;
}

/** Neighboring days among those shown. */
export interface DayRun {
	column: number;
	span: number;
}

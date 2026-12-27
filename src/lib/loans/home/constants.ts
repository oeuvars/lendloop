import type { HomeVisit } from "./types";

/**
 * How much Home shows of one kind.
 */
export const HOME_LIMITS = {
	/** Tools whose requests have a card. */
	CARDS: 4,

	/** Loans that have a row under "Next". */
	ROWS: 6,

	/** Most items the line about late tools lists. Beyond it the last item counts the tools left unnamed. */
	LATE_ITEMS: 3,

	/** How many days before the first day of a loan its row offers an email to the other side. */
	EMAIL_DAYS_AHEAD: 1,
} as const;

/**
 * The sentences of Home's own that take no name.
 */
export const HOME_SENTENCES = {
	/** Heads the page once every loan of the visit is answered or closed. */
	NOTHING_WAITS: "Nothing waits for you.",
} as const;

/**
 * Visits to Home.
 */
export const HOME_VISITS = {
	/** A visit that has shown nothing yet. Every visit starts from it. */
	UNSEEN: { openLoans: new Map(), closedLoans: new Map(), cardRequestIds: new Map() } as HomeVisit,
} as const;

/**
 * The neighborhood the board serves.
 */
export const COMMUNITY = {
	/** IANA time zone in which every lending date is read. */
	TIME_ZONE: "Asia/Kolkata",
} as const;

/**
 * Closed sets that describe a tool.
 */
export const TOOL = {
	/** Listing categories, in the order lists are grouped. */
	CATEGORIES: [
		"power-tools",
		"hand-tools",
		"garden",
		"kitchen",
		"camping",
		"cleaning",
		"automotive",
		"other",
	],

	/** How worn a tool is, from best to worst. */
	CONDITIONS: ["new", "good", "fair", "worn"],

	/** Who can take a listing down: the person who listed it, or an admin. */
	REMOVERS: ["owner", "admin"],
} as const;

/**
 * Closed sets that describe a loan.
 */
export const LOAN = {
	/** Stored states of a loan. Overdue is derived and is not one of them. */
	STATUSES: ["requested", "approved", "declined", "cancelled", "expired", "returned"],
} as const;

/**
 * Closed sets that describe a notification.
 */
export const NOTIFICATION = {
	/** The events a person is told about. */
	KINDS: [
		"loan.requested",
		"loan.approved",
		"loan.declined",
		"loan.cancelled",
		"loan.expired",
		"loan.returned",
		"loan.overdue",
	],

	/** States of a notification in the outbox. */
	STATUSES: ["queued", "dispatched", "claimed", "sent", "failed", "unconfirmed", "dead"],
} as const;

/**
 * Closed sets that describe a user.
 */
export const USER = {
	/** Roles stored on a user row. */
	ROLES: ["user", "admin"],
} as const;

/**
 * Errors a Convex function returns to a client.
 */
export const ERROR = {
	/** Every code a `ConvexError` can carry. */
	CODES: [
		"UNAUTHENTICATED",
		"FORBIDDEN",
		"NOT_FOUND",
		"INVALID_INPUT",
		"INVALID_TRANSITION",
		"DATES_UNAVAILABLE",
		"LIMIT_REACHED",
	],
} as const;

/**
 * Bounds on a listing and on the public catalog.
 */
export const LISTING_LIMITS = {
	/** Shortest tool name, in characters. */
	NAME_MIN_LENGTH: 3,

	/** Longest tool name, in characters. */
	NAME_MAX_LENGTH: 60,

	/** Longest tool description, in characters. */
	DESCRIPTION_MAX_LENGTH: 280,

	/** Most tools the public catalog returns. */
	PUBLIC_CATALOG_SIZE: 60,
} as const;

/**
 * Bounds on a borrow request.
 */
export const LOAN_POLICY = {
	/** Longest range in days, counting both the start and the end date. */
	MAX_RANGE_DAYS: 14,

	/** Furthest ahead a loan can start, in days from today. */
	MAX_LEAD_DAYS: 60,

	/** Most requests one borrower can have waiting for an answer. */
	MAX_OPEN_REQUESTS: 5,
} as const;

/**
 * When an overdue loan is reminded.
 */
export const REMINDER_POLICY = {
	/** Most reminders one loan receives. */
	MAX_REMINDERS: 6,

	/** Community calendar days between two reminders for one loan. */
	INTERVAL_DAYS: 2,
} as const;

/**
 * What the admin health view reports.
 */
export const AUTOMATION_HEALTH = {
	/** A scheduled workflow that has been silent this long (in milliseconds) is flagged. */
	HEARTBEAT_STALE_AFTER_MS: 26 * 60 * 60 * 1000,

	/** Highest number of notifications counted per status. */
	COUNT_CAP: 1000,

	/** Number of recent workflow failures listed. */
	RECENT_FAILURES: 20,
} as const;

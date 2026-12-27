import { SIGNATURE } from "../shared/constants";
import type { LoanParty, LoanStatus, NotificationKind } from "../shared/types";

/**
 * Spans of time, for turning counts into milliseconds.
 */
export const DURATION = {
	/** One second (in milliseconds). */
	SECOND_MS: 1000,

	/** One day of 24 hours (in milliseconds). */
	DAY_MS: 24 * 60 * 60 * 1000,
} as const;

/**
 * How a notification is pushed to n8n and retried.
 */
export const DISPATCH_POLICY = {
	/** Dispatch attempts before a row is dead. */
	MAX_ATTEMPTS: 5,

	/** Wait after each failed attempt (in milliseconds). The last one repeats. */
	BACKOFF_MS: [30_000, 2 * 60_000, 10 * 60_000, 60 * 60_000],

	/** Longest wait for n8n to answer (in milliseconds). */
	REQUEST_TIMEOUT_MS: 10_000,

	/**
	 * Client errors worth another attempt. n8n answers 404 while a workflow is
	 * unpublished or still loading at startup.
	 */
	// Widened from a tuple so that any response status can be tested with `includes`.
	RETRYABLE_CLIENT_ERRORS: [404, 408, 425, 429] as readonly number[],

	/** A claim with no result after this long is unconfirmed (in milliseconds). */
	CLAIM_TIMEOUT_MS: 15 * 60_000,

	/** How often due rows are swept (in minutes). */
	SWEEP_INTERVAL_MINUTES: 5,

	/** Most rows one sweep handles. */
	SWEEP_BATCH_SIZE: 100,

	/** Longest stored error text, in characters. */
	ERROR_MAX_LENGTH: 500,
} as const;

/**
 * Paths of the HTTP actions n8n calls.
 */
export const AUTOMATION_ROUTES = {
	/** Loans due a reminder. */
	OVERDUE: "/automation/loans/overdue",

	/** Claim of a notification key before a send. */
	CLAIM: "/automation/notifications/claim",

	/** Outcome of a send. */
	RESULT: "/automation/notifications/result",

	/** Report from the error workflow. */
	FAILURES: "/automation/failures",
} as const;

/**
 * Workflows that run on a schedule and are expected to call in.
 */
export const SCHEDULED_WORKFLOWS = {
	/** The daily reminder run. */
	OVERDUE_REMINDERS: "overdue-reminders",
} as const;

/**
 * Who a notification goes to and where its link leads.
 */
export const NOTIFICATION_ROUTING = {
	/** The recipient of each kind. */
	RECIPIENT: {
		"loan.requested": "lender",
		"loan.approved": "borrower",
		"loan.declined": "borrower",
		"loan.cancelled": "lender",
		"loan.expired": "borrower",
		"loan.returned": "borrower",
		"loan.overdue": "borrower",
	} satisfies Record<NotificationKind, LoanParty>,

	/** The section of the app with the loans of each party. A loan's page is its id below that. */
	PATH: {
		lender: "/incoming",
		borrower: "/requests",
	} satisfies Record<LoanParty, string>,
} as const;

/**
 * The loan state machine: the statuses each status can move to.
 */
export const LOAN_TRANSITIONS: Readonly<Record<LoanStatus, readonly LoanStatus[]>> = {
	/** Waiting for the lender. */
	requested: ["approved", "declined", "cancelled", "expired"],

	/** Booked or out with the borrower. */
	approved: ["cancelled", "returned"],

	/** Final. */
	declined: [],

	/** Final. */
	cancelled: [],

	/** Final. */
	expired: [],

	/** Final. */
	returned: [],
} as const;

/**
 * How the stored community day is kept current.
 */
export const DAY_CHECK = {
	/** Minutes between checks, which bounds how long an open screen can lag midnight. */
	INTERVAL_MINUTES: 10,
} as const;

/**
 * Closed sets that describe an audit log entry.
 */
export const AUDIT = {
	/** The admin actions that are recorded. */
	ACTIONS: ["listing.removed", "lender.trusted", "lender.untrusted"],

	/** The tables a recorded action can point at. */
	TARGET_TYPES: ["tools", "users"],
} as const;

/**
 * The wire format of n8n's report on a send.
 */
export const RESULT_REPORT = {
	/** What a workflow can say became of a message it claimed. */
	OUTCOMES: ["sent", "failed", "unknown"],
} as const;

/**
 * Closed sets that describe a stored picture.
 */
export const PHOTO_ROW = {
	/** A ticket was given out, a listing shows the picture, or its files are to be deleted. */
	STATUSES: ["reserved", "attached", "discarded"],
} as const;

/**
 * How long a picture is waited for, and how its files are deleted.
 */
export const PHOTO_POLICY = {
	/** A reservation no listing has taken lapses after this long (in milliseconds). */
	RESERVATION_MS: 60 * 60_000,

	/**
	 * Allowed for the clocks of Convex and the photos service to differ once a ticket has
	 * ended (in milliseconds). A delete made later than this is the last one.
	 */
	CLOCK_MARGIN_MS: SIGNATURE.TOLERANCE_MS,

	/** Wait after each failed delete (in milliseconds). The last one repeats for ever. */
	DELETE_BACKOFF_MS: [5 * 60_000, 15 * 60_000, 60 * 60_000],

	/** Longest wait for the photos service to answer a delete (in milliseconds). */
	REQUEST_TIMEOUT_MS: 10_000,

	/** How often due rows are swept (in minutes). */
	SWEEP_INTERVAL_MINUTES: 5,

	/** Most rows one sweep handles. */
	SWEEP_BATCH_SIZE: 100,
} as const;

/**
 * Per-user rate limits on writes that create rows.
 */
export const RATE_LIMITS = {
	/** New listings. */
	CREATE_LISTING: { kind: "token bucket", rate: 20, period: 60 * 60_000, capacity: 10 },

	/** New borrow requests. */
	REQUEST_LOAN: { kind: "token bucket", rate: 20, period: 60 * 60_000, capacity: 10 },

	/** Tickets for a picture upload. Every try takes one, so there are more than for listings. */
	RESERVE_PHOTO: { kind: "token bucket", rate: 30, period: 60 * 60_000, capacity: 10 },
} as const;

/**
 * How much closed history a loan list returns.
 */
export const LOAN_HISTORY = {
	/** Newest closed loans returned next to every open one. */
	CLOSED_LOANS: 50,
} as const;

/**
 * How many tools a search for free days returns.
 */
export const FREE_SEARCH = {
	/** Most free tools returned at once. */
	LIMIT: 60,
} as const;

/**
 * Names stored for a user whose identity provider sends none or too much.
 */
export const USER_DEFAULTS = {
	/** Shown when the identity has no given name. */
	FIRST_NAME: "Neighbor",

	/** Stored when the identity has no family name. */
	LAST_INITIAL: "",

	/** Longest stored first name, in characters. */
	FIRST_NAME_MAX_LENGTH: 60,
} as const;

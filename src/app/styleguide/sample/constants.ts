import type { Profile } from "../../../../shared/types";
import type { SampleLoan, SampleNeighbor, SampleTool } from "./types";

/**
 * Addresses of the sample section.
 */
export const SAMPLE_ROUTES = {
	/** The section with a list. An opened loan is one segment below. */
	LOANS: "/styleguide/sample/loans",

	/** A section whose list is empty. */
	NOTHING: "/styleguide/sample/nothing",

	/** A page that is one wide pane. */
	TABLE: "/styleguide/sample/table",
} as const;

/**
 * The links of the sample frame.
 */
export const SAMPLE_LINKS = {
	/** The loans. It carries the count of requests that wait. */
	LOANS: { href: SAMPLE_ROUTES.LOANS, label: "Loans" },

	/** The section with nothing in it. */
	NOTHING: { href: SAMPLE_ROUTES.NOTHING, label: "Nothing yet" },

	/** The wide page. */
	TABLE: { href: SAMPLE_ROUTES.TABLE, label: "Table" },
} as const;

/**
 * The navigation of the sample frame.
 */
export const SAMPLE_NAVIGATION = {
	/** What the frame links to, in order. */
	LINKS: [SAMPLE_LINKS.LOANS, SAMPLE_LINKS.NOTHING, SAMPLE_LINKS.TABLE],
} as const;

/**
 * Words that more than one file of the sample section says.
 */
export const SAMPLE_WORDS = {
	/** Said while the loans are on their way. */
	LOADING: "Loading your loans",

	/** Says that there is nothing, in the list on a phone and in the pane beside it elsewhere. */
	NOTHING_TITLE: "No one has asked yet",

	/** What will show up there. */
	NOTHING_SENTENCE: "Requests for your tools show up here for you to approve or decline.",
} as const;

/**
 * Who is signed in to the sample. Every sample loan is of one of their tools.
 */
export const SAMPLE_ACCOUNT = {
	/** The lender. */
	LENDER: {
		firstName: "Asha",
		lastInitial: "K",
		email: "asha.k@example.com",
		role: "user",
		isTrustedLender: true,
	} satisfies Profile,
} as const;

/**
 * The neighbors who borrow.
 */
export const SAMPLE_NEIGHBORS = {
	/** Asks for the sander. */
	RAVI: {
		firstName: "Ravi",
		lastInitial: "M",
		email: "ravi.m@example.com",
		history: { returnedCount: 4, returnedLateCount: 0 },
	},

	/** Asks for the sander on a day Ravi wants too, and collects the torch later. */
	MEERA: {
		firstName: "Meera",
		lastInitial: "S",
		email: "meera.s@example.com",
		history: { returnedCount: 0, returnedLateCount: 0 },
	},

	/** Has the drill and is late with it. */
	DANIEL: {
		firstName: "Daniel",
		lastInitial: "O",
		email: "daniel.o@example.com",
		history: { returnedCount: 2, returnedLateCount: 1 },
	},

	/** Has the socket set, and has returned the ladder. */
	TOM: {
		firstName: "Tom",
		lastInitial: "H",
		email: "tom.h@example.com",
		history: { returnedCount: 6, returnedLateCount: 0 },
	},
} as const satisfies Record<string, SampleNeighbor>;

/**
 * The tools that are lent. A tool is pictured when its name is in the catalog of renders.
 */
export const SAMPLE_TOOLS = {
	/** Asked for by two people. */
	SANDER: { toolId: "sander", name: "Orbital sander", category: "power-tools", condition: "good", timesLent: 9 },

	/** Out and late. */
	DRILL: { toolId: "drill", name: "Cordless drill", category: "power-tools", condition: "good", timesLent: 12 },

	/** Out and due soon. */
	SOCKET_SET: {
		toolId: "socket-set",
		name: "Socket set",
		category: "hand-tools",
		condition: "new",
		timesLent: 5,
	},

	/** Approved for later. */
	TORCH: { toolId: "torch", name: "Work torch", category: "other", condition: "good", timesLent: 2 },

	/** Back again. It has no picture. */
	LADDER: { toolId: "ladder", name: "Combination ladder", category: "other", condition: "fair", timesLent: 3 },
} as const satisfies Record<string, SampleTool>;

/**
 * One loan for each thing a page has to draw.
 */
export const SAMPLE_LOANS = {
	/** In no order a page may rely on. */
	ALL: [
		{
			loanId: "sander-ravi",
			tool: SAMPLE_TOOLS.SANDER,
			borrower: SAMPLE_NEIGHBORS.RAVI,
			status: "requested",
			startsIn: 3,
			endsIn: 5,
			askedDaysAgo: 1,
			messages: [{ kind: "loan.requested", daysAgo: 1 }],
		},
		{
			loanId: "sander-meera",
			tool: SAMPLE_TOOLS.SANDER,
			borrower: SAMPLE_NEIGHBORS.MEERA,
			status: "requested",
			startsIn: 5,
			endsIn: 7,
			askedDaysAgo: 0,
			messages: [{ kind: "loan.requested", status: "queued", daysAgo: 0 }],
		},
		{
			loanId: "drill-daniel",
			tool: SAMPLE_TOOLS.DRILL,
			borrower: SAMPLE_NEIGHBORS.DANIEL,
			status: "approved",
			startsIn: -10,
			endsIn: -4,
			askedDaysAgo: 13,
			decidedDaysAgo: 12,
			// A reminder goes on the first late day and every second day after it.
			messages: [
				{ kind: "loan.requested", daysAgo: 13 },
				{ kind: "loan.approved", daysAgo: 12 },
				{ kind: "loan.overdue", daysAgo: 3 },
				{ kind: "loan.overdue", daysAgo: 1 },
			],
		},
		{
			loanId: "socket-set-tom",
			tool: SAMPLE_TOOLS.SOCKET_SET,
			borrower: SAMPLE_NEIGHBORS.TOM,
			status: "approved",
			startsIn: -2,
			endsIn: 2,
			askedDaysAgo: 5,
			decidedDaysAgo: 4,
			messages: [
				{ kind: "loan.requested", daysAgo: 5 },
				{ kind: "loan.approved", daysAgo: 4 },
			],
		},
		{
			loanId: "torch-meera",
			tool: SAMPLE_TOOLS.TORCH,
			borrower: SAMPLE_NEIGHBORS.MEERA,
			status: "approved",
			startsIn: 6,
			endsIn: 8,
			askedDaysAgo: 3,
			decidedDaysAgo: 2,
			messages: [
				{ kind: "loan.requested", daysAgo: 3 },
				{ kind: "loan.approved", status: "unconfirmed", daysAgo: 2 },
			],
		},
		{
			loanId: "ladder-tom",
			tool: SAMPLE_TOOLS.LADDER,
			borrower: SAMPLE_NEIGHBORS.TOM,
			status: "returned",
			startsIn: -12,
			endsIn: -10,
			askedDaysAgo: 15,
			decidedDaysAgo: 14,
			returnedDaysAgo: 10,
			messages: [
				{ kind: "loan.requested", daysAgo: 15 },
				{ kind: "loan.approved", daysAgo: 14 },
				{ kind: "loan.returned", daysAgo: 10 },
			],
		},
	] satisfies SampleLoan[],
} as const;

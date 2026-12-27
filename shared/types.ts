import type { Id } from "../convex/_generated/dataModel";
import type { ERROR, LOAN, NOTIFICATION, PHOTO, TOOL, USER } from "./constants";

export type ToolCategory = (typeof TOOL.CATEGORIES)[number];
export type ToolCondition = (typeof TOOL.CONDITIONS)[number];
export type ListingRemover = (typeof TOOL.REMOVERS)[number];
export type LoanStatus = (typeof LOAN.STATUSES)[number];
export type NotificationKind = (typeof NOTIFICATION.KINDS)[number];
export type NotificationStatus = (typeof NOTIFICATION.STATUSES)[number];
export type Role = (typeof USER.ROLES)[number];
export type ErrorCode = (typeof ERROR.CODES)[number];
export type PhotoType = (typeof PHOTO.ACCEPTED_TYPES)[number];

/** The side of a loan a person is on. */
export type LoanParty = "lender" | "borrower";

/** Two `YYYY-MM-DD` dates, both inclusive. */
export interface DateRange {
	startDate: string;
	endDate: string;
}

/** Payload of a `ConvexError`. A type alias, because Convex values need an index signature. */
export type ErrorData = {
	code: ErrorCode;
};

/** The picture a lender uploaded of a tool. */
export interface ToolPhoto {
	/** Address of the whole picture. */
	large: string;
	/** Address of the square one, for discs and lists. */
	small: string;
	/** Size of the whole picture (in pixels). */
	width: number;
	height: number;
}

/** Leave to store one picture. The browser sends `headers` with the upload and reads nothing out of them. */
export interface PhotoTicket {
	/** Where the upload goes, with `PUT`. */
	address: string;
	headers: Record<string, string>;
}

/** What the photos service answers once a picture is stored. It proves to Convex that the files exist and how large they are. */
export interface StoredPhoto {
	key: string;
	width: number;
	height: number;
	receipt: string;
}

/** A tool as an anonymous visitor sees it. */
export interface PublicTool {
	name: string;
	category: ToolCategory;
	isOnLoan: boolean;
}

/** The signed-in user's own account. */
export interface Profile {
	firstName: string;
	lastInitial: string;
	email: string;
	role: Role;
	isTrustedLender: boolean;
}

/** Another user as any signed-in user sees them. */
export interface Neighbor {
	firstName: string;
	lastInitial: string;
}

export interface Lender extends Neighbor {
	isTrustedLender: boolean;
}

export interface ToolSummary {
	toolId: Id<"tools">;
	name: string;
	category: ToolCategory;
	condition: ToolCondition;
	description: string;
	isOnLoan: boolean;
	/** The day the tool is due back. Null while it is in, and once the loan it is out on is late. */
	dueDate: string | null;
	isOwn: boolean;
	lender: Lender;
	photo: ToolPhoto | null;
}

export interface ToolDetail extends ToolSummary {
	bookedRanges: DateRange[];
}

/** The tools of other people that are free on every one of some days. */
export interface FreeTools {
	/** Newest first. */
	tools: ToolSummary[];
	/** Whether `tools` holds all of them. A longer list stops at a limit. */
	isComplete: boolean;
}

/** One of the caller's own listings, removed ones included. */
export interface Listing {
	toolId: Id<"tools">;
	name: string;
	category: ToolCategory;
	condition: ToolCondition;
	description: string;
	isOnLoan: boolean;
	isListed: boolean;
	canRemove: boolean;
	removedBy: ListingRemover | null;
	removedAt: number | null;
	photo: ToolPhoto | null;
}

/** One notification shown in the history of a loan. */
export interface LoanActivity {
	notificationId: Id<"notifications">;
	kind: NotificationKind;
	status: NotificationStatus;
	recipient: LoanParty;
	createdAt: number;
	sentAt: number | null;
}

export interface Loan {
	loanId: Id<"loans">;
	tool: {
		toolId: Id<"tools">;
		name: string;
		category: ToolCategory;
		condition: ToolCondition;
		/** False once the listing is removed. Its page then opens only for its owner and admins. */
		isListed: boolean;
		photo: ToolPhoto | null;
	};
	startDate: string;
	endDate: string;
	status: LoanStatus;
	isOverdue: boolean;
	daysOverdue: number;
	requestedAt: number;
	decidedAt: number | null;
	returnedAt: number | null;
	activity: LoanActivity[];
}

/** A loan as its borrower sees it. `email` is set only while the loan is approved. */
export interface BorrowedLoan extends Loan {
	lender: Lender & { email: string | null };
	canCancel: boolean;
}

/** How the past loans between one lender and one borrower went. */
export interface BorrowerHistory {
	/**
	 * Loans from this lender that went out and came back. One marked returned before its start
	 * date is not counted.
	 */
	returnedCount: number;
	/** Those of them the lender marked returned after the end date. */
	returnedLateCount: number;
}

/** A loan as its lender sees it. `email` is set only while the loan is approved. */
export interface IncomingLoan extends Loan {
	tool: Loan["tool"] & {
		/** Times the tool has gone out, the loan it is out on now included. */
		timesLent: number;
	};
	borrower: Neighbor & {
		email: string | null;
		/** Covers the caller's own loans only, never what the borrower did with another lender. */
		history: BorrowerHistory;
		/**
		 * The caller's loans this borrower has out now. Each of them is in the same list. A
		 * `Neighbor` carries no id and two borrowers can share a first name and an initial, so
		 * the browser cannot match the rows of that list to a person itself.
		 */
		currentLoanIds: Id<"loans">[];
	};
}

export interface AdminLoan extends Loan {
	lender: Lender & { email: string };
	borrower: Neighbor & { email: string };
}

export interface LenderAccount extends Lender {
	userId: Id<"users">;
	email: string;
	listingCount: number;
}

/** One listing as an admin opens it, removed or not. */
export interface AdminListing extends ToolSummary {
	isListed: boolean;
	lender: LenderAccount;
	/** The requests and the approved loans on the tool, by start date. */
	openLoans: AdminLoan[];
}

export interface NotificationCount {
	status: NotificationStatus;
	count: number;
	/** True when there are more rows than `count`. */
	isCapped: boolean;
}

export interface WorkflowFailure {
	failureId: Id<"automationFailures">;
	workflow: string;
	executionId: string;
	node: string;
	message: string;
	occurredAt: number;
}

export interface WorkflowHeartbeat {
	workflow: string;
	lastSeenAt: number | null;
}

export interface AutomationHealth {
	counts: NotificationCount[];
	failures: WorkflowFailure[];
	heartbeats: WorkflowHeartbeat[];
}

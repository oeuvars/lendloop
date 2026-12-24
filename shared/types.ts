import type { Id } from "../convex/_generated/dataModel";
import type { ERROR, LOAN, NOTIFICATION, TOOL, USER } from "./constants";

export type ToolCategory = (typeof TOOL.CATEGORIES)[number];
export type ToolCondition = (typeof TOOL.CONDITIONS)[number];
export type ListingRemover = (typeof TOOL.REMOVERS)[number];
export type LoanStatus = (typeof LOAN.STATUSES)[number];
export type NotificationKind = (typeof NOTIFICATION.KINDS)[number];
export type NotificationStatus = (typeof NOTIFICATION.STATUSES)[number];
export type Role = (typeof USER.ROLES)[number];
export type ErrorCode = (typeof ERROR.CODES)[number];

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
	isOwn: boolean;
	lender: Lender;
}

export interface ToolDetail extends ToolSummary {
	bookedRanges: DateRange[];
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
		/** False once the listing is removed. Its page then opens only for its owner and admins. */
		isListed: boolean;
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

/** A loan as its lender sees it. `email` is set only while the loan is approved. */
export interface IncomingLoan extends Loan {
	borrower: Neighbor & { email: string | null };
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

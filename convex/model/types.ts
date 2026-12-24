import type { Infer } from "convex/values";
import type { DateRange } from "../../shared/types";
import type { Doc, Id } from "../_generated/dataModel";
import type { auditAction, auditTargetType } from "../lib/validators";

/** The user a call acts for. Internal functions have none. */
export type Actor = Doc<"users"> | null | undefined;

/** What the loans on one tool mean for its availability. */
export interface ToolOccupancy {
	isOnLoan: boolean;
	hasApprovedLoan: boolean;
	bookedRanges: DateRange[];
}

type AuditTargetType = Infer<typeof auditTargetType>;

/** An admin action to be written to the audit log. */
export interface AuditEntry {
	action: Infer<typeof auditAction>;
	target: { [Table in AuditTargetType]: { type: Table; id: Id<Table> } }[AuditTargetType];
}

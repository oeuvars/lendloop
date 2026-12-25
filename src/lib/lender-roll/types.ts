import type { Id } from "../../../convex/_generated/dataModel";
import type { Neighbor } from "../../../shared/types";

/** One person in the list of lenders, ready to show. */
export interface LenderRow {
	userId: Id<"users">;
	/** Whose initial opens the row. */
	person: Pick<Neighbor, "firstName">;
	name: string;
	/** How many tools they list, in words. */
	line: string;
	/** Set for a Trusted Lender only. */
	status: string | null;
}

/** Lenders under one heading. */
export interface LenderGroup {
	title: string;
	rows: LenderRow[];
}

/** The list of lenders: its groups, and the ids in the order of its rows. */
export interface LenderQueue {
	groups: LenderGroup[];
	ids: Id<"users">[];
}

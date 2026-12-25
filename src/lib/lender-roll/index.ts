import { STATUS_DISPLAY } from "@/components/ui/constants";
import { neighborNames } from "@/lib/neighbors";
import { toolFacts } from "@/lib/tool-facts";
import type { LenderAccount, ToolSummary } from "../../../shared/types";
import { LENDER_WORDS } from "./constants";
import type { LenderQueue, LenderRow } from "./types";

/** What the admin screens say about the people who lend, and in which order they stand. */
export class LenderRoll {
	/**
	 * Those who list a tool, then those who list none now, each group in the order it arrived. A group
	 * without a person is left out.
	 */
	queue(lenders: LenderAccount[]): LenderQueue {
		const groups = [
			{ title: LENDER_WORDS.LISTING_GROUP, members: lenders.filter(({ listingCount }) => listingCount > 0) },
			{ title: LENDER_WORDS.NO_LISTED_TOOLS, members: lenders.filter(({ listingCount }) => listingCount === 0) },
		]
			.filter(({ members }) => members.length > 0)
			.map(({ title, members }) => ({ title, rows: members.map((lender) => this.row(lender)) }));

		return { groups, ids: groups.flatMap(({ rows }) => rows.map(({ userId }) => userId)) };
	}

	/** What the Trusted Lender badge of a person changes. */
	describeBadge(name: string) {
		return `Neighbors see these words beside every tool ${name} lists.`;
	}

	/** What a screen reader hears for the switch that gives and takes away the badge. */
	switchName(name: string) {
		return `${LENDER_WORDS.BADGE}: ${name}`;
	}

	/** What is said once a change of the badge went through, and when it did not. */
	describeTrustChange({ name, isTrustedLender }: { name: string; isTrustedLender: boolean }) {
		return {
			done: `${name} is ${isTrustedLender ? "now" : "no longer"} a ${LENDER_WORDS.BADGE}.`,
			failed: `The ${LENDER_WORDS.BADGE} setting for ${name} was not changed.`,
		};
	}

	describeNoTools(name: string) {
		return `${name} has no listed tools.`;
	}

	/** The two lines under the name of a listed tool, for example "Garden, fair" and "Available". */
	describeTool({ category, condition, isOnLoan }: Pick<ToolSummary, "category" | "condition" | "isOnLoan">) {
		return {
			facts: toolFacts.summaryOf({ category, condition }),
			availability: STATUS_DISPLAY.TOOL[isOnLoan ? "on-loan" : "available"].label,
		};
	}

	private row(lender: LenderAccount): LenderRow {
		const { userId, firstName, listingCount, isTrustedLender } = lender;

		return {
			userId,
			person: { firstName },
			name: neighborNames.describe(lender),
			line: this.describeListings(listingCount),
			status: isTrustedLender ? LENDER_WORDS.TRUSTED : null,
		};
	}

	private describeListings(listingCount: number) {
		if (listingCount === 0) return LENDER_WORDS.NO_LISTED_TOOLS;

		return `${listingCount} listed ${listingCount === 1 ? "tool" : "tools"}`;
	}
}

export const lenderRoll = new LenderRoll();

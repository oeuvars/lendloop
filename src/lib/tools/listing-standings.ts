import { STATUS_DISPLAY } from "@/components/ui/constants";
import type { DateWriter } from "@/lib/dates/writer";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import { toolFacts } from "@/lib/tool-facts";
import type { IncomingLoan, Listing } from "../../../shared/types";
import { REMOVAL_DISPLAY } from "./constants";
import type { ListingStanding } from "./types";

/**
 * Reads the lender's loans for what they say about one listing. A loan is out from its start date until
 * it is marked returned, so a late one is out too.
 */
export class ListingStandings {
	/** `loans` are all of the lender's, on any tool and in any order. */
	of(listing: Listing, { loans, dates }: { loans: IncomingLoan[]; dates: DateWriter }): ListingStanding {
		if (!listing.isListed) {
			const { removedBy } = listing;

			return {
				status: removedBy ? { label: REMOVAL_DISPLAY.STATUSES[removedBy], tone: "normal" } : null,
				specifications: toolFacts.of(listing),
				removalBlocker: null,
			};
		}

		const onTool = loans.filter((loan) => loan.tool.toolId === listing.toolId);
		const approved = onTool
			.filter((loan) => loan.status === "approved")
			.sort((first, second) => first.startDate.localeCompare(second.startDate));
		// A late borrower still has the tool, whoever was to get it next.
		const current =
			approved.find((loan) => loan.isOverdue) ?? approved.find((loan) => loan.startDate <= dates.today);
		const next = approved.find((loan) => loan.startDate > dates.today);
		const requestCount = onTool.filter((loan) => loan.status === "requested").length;
		const whereabouts = current ? this.possession(current, { dates }) : this.vacancy(next, { dates });

		return {
			status: this.statusOf(current, { dates }),
			specifications: [...whereabouts, ...this.waiting(requestCount)],
			removalBlocker: listing.canRemove ? null : this.removalBlocker(approved, { today: dates.today }),
		};
	}

	private statusOf(
		current: IncomingLoan | undefined,
		{ dates }: { dates: DateWriter },
	): ListingStanding["status"] {
		if (!current) return STATUS_DISPLAY.TOOL.available;
		if (current.isOverdue) return { label: loanBook.describeLateness(current.daysOverdue), tone: "alert" };

		return { label: this.backOn(current, { dates }), tone: "normal" };
	}

	/** "Back Mon 28", with the month when `hasMonth` or when it is not the current one. */
	private backOn(loan: IncomingLoan, { dates, hasMonth }: { dates: DateWriter; hasMonth?: boolean }) {
		return `Back ${dates.day(loan.endDate, { hasMonth })}`;
	}

	/** Who has the tool, and when it is back or how late it is. */
	private possession(loan: IncomingLoan, { dates }: { dates: DateWriter }) {
		const due = loan.isOverdue
			? loanBook.describeLateness(loan.daysOverdue)
			: this.backOn(loan, { dates, hasMonth: true });

		return [`${neighborNames.describe(loan.borrower)} has it`, due];
	}

	/** That the tool is in, and from when it is booked. */
	private vacancy(next: IncomingLoan | undefined, { dates }: { dates: DateWriter }) {
		const { label } = STATUS_DISPLAY.TOOL.available;

		return next ? [label, `Booked from ${dates.day(next.startDate, { hasMonth: true })}`] : [label];
	}

	private waiting(requestCount: number) {
		if (requestCount === 0) return [];

		return [`${requestCount} ${requestCount === 1 ? "request" : "requests"} to answer`];
	}

	/** `approved` are the approved loans on a tool whose listing has to stay. */
	private removalBlocker(approved: IncomingLoan[], { today }: { today: string }) {
		const opening = "You can remove this listing once";
		const [loan] = approved;

		// The server knows of a loan that this list does not show yet.
		if (!loan) return `${opening} its approved loan is over.`;
		if (approved.length > 1) return `${opening} its ${approved.length} approved loans are over.`;

		const name = neighborNames.describe(loan.borrower);
		const isWithBorrower = loan.isOverdue || loan.startDate <= today;

		return isWithBorrower ? `${opening} ${name} brings it back.` : `${opening} the loan to ${name} is over.`;
	}
}

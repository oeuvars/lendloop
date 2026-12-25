import { countCalendarDays, shiftCalendarDate } from "@/components/ui/calendar-date";
import { STRIP_DAYS } from "@/components/ui/day-strip/constants";
import type { DateRange, IncomingLoan } from "../../../../shared/types";
import { sortedBy } from "../order";

/** Which requests for a tool compete for the same days. */
export class RequestRivals {
	/**
	 * Every request that waits for the tool of `loan`, in groups linked by shared days. The group of
	 * `loan` comes first and `loan` leads it. The other groups, and the others inside a group, go by
	 * their first day.
	 */
	groups(loan: IncomingLoan, { loans }: { loans: IncomingLoan[] }): IncomingLoan[][] {
		const others = loans.filter(
			(other) =>
				other.status === "requested" &&
				other.tool.toolId === loan.tool.toolId &&
				other.loanId !== loan.loanId,
		);
		const linked: { requests: IncomingLoan[]; endDate: string }[] = [];

		for (const request of sortedBy([loan, ...others], (each) => [each.startDate, each.requestedAt])) {
			const group = linked.at(-1);
			if (group && request.startDate <= group.endDate) {
				group.requests.push(request);
				if (request.endDate > group.endDate) group.endDate = request.endDate;
			} else {
				linked.push({ requests: [request], endDate: request.endDate });
			}
		}

		const groups = linked.map(({ requests }) => requests);
		const own = groups.find((group) => group.includes(loan)) ?? [loan];

		return [[loan, ...own.filter((other) => other !== loan)], ...groups.filter((group) => group !== own)];
	}

	/** The request to answer once `loan` is declined: the one that stands next to it. */
	after(loan: IncomingLoan, { loans }: { loans: IncomingLoan[] }): IncomingLoan | null {
		return this.groups(loan, { loans }).flat()[1] ?? null;
	}

	/** The days two requests that clash have in common. */
	sharedDays(first: DateRange, second: DateRange): DateRange {
		return {
			startDate: first.startDate > second.startDate ? first.startDate : second.startDate,
			endDate: first.endDate < second.endDate ? first.endDate : second.endDate,
		};
	}

	/**
	 * Where the strip of a group longer than two weeks starts: the day before the first day two of its
	 * requests share. Undefined for a group that fits.
	 */
	stripStart(group: IncomingLoan[]) {
		// The group is linked, so the second to start is the first to share a day.
		const [first, second] = sortedBy(group, (request) => [request.startDate]);
		if (!second) return undefined;

		const endDate = group.map((request) => request.endDate).sort().at(-1) ?? first.endDate;
		if (countCalendarDays({ startDate: first.startDate, endDate }) <= STRIP_DAYS.FORTNIGHT) return undefined;

		return shiftCalendarDate(second.startDate, { days: -1 });
	}
}

import { countCalendarDays, shiftCalendarDate } from "@/components/ui/calendar-date";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import type { DateWriter } from "@/lib/dates/writer";
import { loanBook } from "@/lib/loans";
import type { BorrowerHistory, DateRange, IncomingLoan } from "../../../../../shared/types";

/** The days that two ranges which overlap have in common. */
function sharedDays(first: DateRange, second: DateRange) {
	const startDate = first.startDate > second.startDate ? first.startDate : second.startDate;
	const endDate = first.endDate < second.endDate ? first.endDate : second.endDate;
	const count = countCalendarDays({ startDate, endDate });

	return Array.from(Array(count).keys(), (days) => shiftCalendarDate(startDate, { days }));
}

/** The short facts under the tool's name. */
export function describeSpecifications({ tool, status }: IncomingLoan) {
	const facts = [CATEGORY_DISPLAY.NAMES[tool.category], `Condition ${tool.condition}`];
	// How often it has gone out helps to answer a request.
	if (status === "requested") facts.push(`Lent ${tool.timesLent} ${tool.timesLent === 1 ? "time" : "times"}`);

	return facts;
}

/** What there is to know about a loan, in one sentence. `rival` is a request that wants some of its days. */
export function describeFinding({
	loan,
	rival,
	dates,
}: {
	loan: IncomingLoan;
	rival?: IncomingLoan;
	dates: DateWriter;
}) {
	const { firstName } = loan.borrower;

	if (loan.status === "requested") {
		if (!rival) return `${firstName} wants it for ${dates.length(loan)}.`;

		return `${firstName} and ${rival.borrower.firstName} both want ${dates.list(sharedDays(loan, rival))}.`;
	}
	if (loan.isOverdue) return `${firstName} is ${loanBook.describeLateness(loan.daysOverdue)}.`;
	if (loan.status === "approved") {
		if (loan.startDate > dates.today) return `${firstName} has it from ${dates.deadline(loan.startDate)}.`;

		return `${firstName} brings it back by ${dates.deadline(loan.endDate)}.`;
	}
	if (loan.returnedAt !== null) {
		return `${firstName} returned it ${dates.age(loan.returnedAt, { isMidSentence: true })}.`;
	}

	return `This request is ${STATUS_DISPLAY.LOAN[loan.status].label.toLowerCase()}.`;
}

/** What the lender's own loans say about this borrower. */
export function describeHistory({ returnedCount, returnedLateCount }: BorrowerHistory) {
	if (returnedCount === 0) return "None";

	const outcome = returnedLateCount === 0 ? "all back on time" : `${returnedLateCount} back late`;

	return `${returnedCount} from you, ${outcome}`;
}

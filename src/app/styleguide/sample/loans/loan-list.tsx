"use client";

import { useDates } from "@/components/shell/use-dates";
import { useOpenedId } from "@/components/shell/use-opened-id";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import { QueueGroup } from "@/components/ui/queue/queue-group";
import { QueueItem } from "@/components/ui/queue/queue-item";
import { QueueSkeleton } from "@/components/ui/queue/queue-skeleton";
import { ToolDisc } from "@/components/ui/tool/tool-disc";
import type { StatusTone } from "@/components/ui/types";
import type { DateWriter } from "@/lib/dates/writer";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import type { IncomingLoan } from "../../../../../shared/types";
import { SAMPLE_ROUTES, SAMPLE_WORDS } from "../constants";
import { useSampleLoans } from "../use-sample-loans";
import { queueLoans } from "./loan-queue";

/** The words of a row under the tool's name and at its right. */
function describeRow(loan: IncomingLoan, dates: DateWriter): { line: string; status: string; tone: StatusTone } {
	const name = neighborNames.describe(loan.borrower);

	if (loan.status === "requested") return { line: name, status: dates.short(loan), tone: "normal" };
	if (loan.isOverdue) return { line: name, status: loanBook.describeLateness(loan.daysOverdue), tone: "alert" };

	if (loan.status === "approved") {
		const isAhead = loan.startDate > dates.today;
		const status = isAhead ? `From ${dates.day(loan.startDate)}` : `Back ${dates.day(loan.endDate)}`;

		return { line: name, status, tone: "normal" };
	}

	const { label, tone } = STATUS_DISPLAY.LOAN[loan.status];

	return { line: `${name}, ${dates.short(loan)}`, status: label, tone };
}

/** The list of the section: a group for each state that has a loan. */
export function LoanList() {
	const loans = useSampleLoans();
	const dates = useDates();
	const queue = loans && queueLoans({ loans, today: dates.today });
	// The ids go in the order of the rows. With nothing in the address the first of them is what opens,
	// so any other order would mark a row from the middle of the list.
	const openedId = useOpenedId(queue?.ids);

	if (!queue) return <QueueSkeleton label={SAMPLE_WORDS.LOADING} />;

	return queue.groups.map((group) => (
		<QueueGroup key={group.title} title={group.title}>
			{group.loans.map((loan) => (
				<QueueItem
					key={loan.loanId}
					href={`${SAMPLE_ROUTES.LOANS}/${loan.loanId}`}
					isOpened={loan.loanId === openedId}
					disc={<ToolDisc tool={loan.tool} />}
					title={loan.tool.name}
					{...describeRow(loan, dates)}
				/>
			))}
		</QueueGroup>
	));
}

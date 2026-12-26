"use client";

import Link from "next/link";
import { OPENED_NOT_FOUND } from "@/components/shell/constants";
import { useDates } from "@/components/shell/use-dates";
import { useOpenedId } from "@/components/shell/use-opened-id";
import { Button } from "@/components/ui/button";
import { DayStrip } from "@/components/ui/day-strip/day-strip";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailColumns } from "@/components/ui/detail/detail-columns";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { DetailNote } from "@/components/ui/detail/detail-note";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import type { IncomingLoan } from "../../../../../shared/types";
import { SAMPLE_ROUTES } from "../constants";
import { useSampleLoans } from "../use-sample-loans";
import { BorrowerColumn, LoanButtons } from "./borrower-column";
import { queueLoans } from "./loan-queue";
import { describeFinding, describeSpecifications } from "./loan-sentences";
import { describeStrip, reminderNotes } from "./loan-strip";
import { MessagesColumn } from "./messages-column";
import { RequestColumn } from "./request-column";

/** One loan, beside the others on its tool. */
function LoanDetail({ loan, loans }: { loan: IncomingLoan; loans: IncomingLoan[] }) {
	const dates = useDates();
	const isRequest = loan.status === "requested";
	const isOpen = isRequest || loan.status === "approved";
	const openLoans = loans
		.filter((other) => other.tool.toolId === loan.tool.toolId)
		.filter((other) => other.status === "requested" || other.status === "approved")
		.sort((first, second) => first.startDate.localeCompare(second.startDate));
	// The other requests that want some of the same days, so that approving this one declines them.
	const rivals = openLoans.filter(
		(other) =>
			isRequest &&
			other.loanId !== loan.loanId &&
			other.status === "requested" &&
			other.startDate <= loan.endDate &&
			loan.startDate <= other.endDate,
	);
	const { firstName } = loan.borrower;

	return (
		<>
			<ToolHeader tool={loan.tool} specifications={describeSpecifications(loan)} />
			<DetailSection title={describeFinding({ loan, rival: rivals[0], dates })}>
				{isOpen && (
					<DayStrip
						label={describeStrip(openLoans, { dates })}
						today={dates.today}
						bars={openLoans.flatMap((open) =>
							loanBook.stripBars(open, {
								today: dates.today,
								label: neighborNames.describe(open.borrower),
							}),
						)}
						notes={reminderNotes(loan, { dates })}
					/>
				)}
			</DetailSection>
			{loan.isOverdue && <LoanButtons loan={loan} className="pane-wide:hidden" />}
			<DetailColumns>
				{isRequest ? (
					[loan, ...rivals].map((request) => <RequestColumn key={request.loanId} loan={request} />)
				) : (
					<BorrowerColumn loan={loan} />
				)}
				{rivals.length === 0 && <MessagesColumn activity={loan.activity} />}
			</DetailColumns>
			{isRequest && (
				<DetailNote>
					{rivals.length > 0
						? "Approving one declines the other, and both get an email."
						: `${firstName} gets an email with your answer.`}
				</DetailNote>
			)}
			{loan.status === "approved" && loan.startDate <= dates.today && (
				<DetailNote>
					{loan.isOverdue
						? `Marking it returned stops the reminders, and ${firstName} gets an email.`
						: `Marking it returned sends ${firstName} an email.`}
				</DetailNote>
			)}
		</>
	);
}

/** What shows beside the list, the same component for the section's address and for a loan's. */
export function OpenedLoan() {
	const loans = useSampleLoans();
	const dates = useDates();
	const queue = loans && queueLoans({ loans, today: dates.today });
	// The list calls this too, to mark the row of what shows here. With the same ids in the same order the
	// two agree, also while the address names nothing.
	const openedId = useOpenedId(queue?.ids);

	if (!loans) return <DetailSkeleton />;

	const loan = loans.find((candidate) => candidate.loanId === openedId);
	// An address can name a loan that is not in the list: an old one, or somebody else's.
	if (!loan) {
		return (
			<EmptyPane loop="large">
				<DetailHeader title="Loan not found">
					<p>{OPENED_NOT_FOUND.REASON}</p>
					<ButtonRow className="mt-6">
						<Button asChild>
							<Link href={SAMPLE_ROUTES.LOANS}>See all loans</Link>
						</Button>
					</ButtonRow>
				</DetailHeader>
			</EmptyPane>
		);
	}

	// Keyed, because the loan that shows while the address names none can change, and an open dialog must
	// not carry over to the next one.
	return <LoanDetail key={loan.loanId} loan={loan} loans={loans} />;
}

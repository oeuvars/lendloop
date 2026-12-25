"use client";

import { useDates } from "@/components/shell/use-dates";
import { DayStrip } from "@/components/ui/day-strip/day-strip";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { DetailColumns } from "@/components/ui/detail/detail-columns";
import { DetailNote } from "@/components/ui/detail/detail-note";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import type { IncomingLoan } from "../../../../shared/types";
import { LoanFacts } from "../loan-facts";
import { MessagesColumn } from "../messages-column";
import { LentLoanButtons } from "./lent-loan-buttons";

/** A loan that was answered or has ended, with what is left to do about it. */
export function LentLoanSummary({ loan, loans }: { loan: IncomingLoan; loans: IncomingLoan[] }) {
	const dates = useDates();
	const { specifications, title, subtitle, strip, note } = loanBook.lentLoan({ loan, loans, dates });
	const isLate = loanBook.phaseOf(loan, { today: dates.today }) === "late";

	return (
		<>
			<ToolHeader tool={loan.tool} specifications={specifications} />
			<DetailSection title={title} note={subtitle}>
				{strip && <DayStrip {...strip} today={dates.today} />}
			</DetailSection>
			{/* A narrow pane puts the buttons of a late loan above the columns, where they are seen first. */}
			{isLate && <LentLoanButtons loan={loan} className="pane-wide:hidden" />}
			<DetailColumns>
				<DetailColumn title={neighborNames.describe(loan.borrower)}>
					<LoanFacts loan={loan} email={loan.borrower.email} />
					<LentLoanButtons loan={loan} className={isLate ? "pane-narrow:hidden" : undefined} />
				</DetailColumn>
				<MessagesColumn activity={loan.activity} />
			</DetailColumns>
			{note && <DetailNote>{note}</DetailNote>}
		</>
	);
}

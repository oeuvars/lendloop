"use client";

import { OpenedTitle } from "@/components/shell/opened-title";
import { useDates } from "@/components/shell/use-dates";
import { DayStrip } from "@/components/ui/day-strip/day-strip";
import { DetailColumn } from "@/components/ui/detail/detail-column";
import { DetailColumns } from "@/components/ui/detail/detail-columns";
import { DetailNote } from "@/components/ui/detail/detail-note";
import { DetailSection } from "@/components/ui/detail/detail-section";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { Fact } from "@/components/ui/fact-list";
import { TextLink } from "@/components/ui/text-link";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import { paths } from "@/lib/routes";
import type { BorrowedLoan } from "../../../../shared/types";
import { LoanFacts } from "../loan-facts";
import { MessagesColumn } from "../messages-column";
import { BorrowedLoanButtons } from "./borrowed-loan-buttons";

/** One loan as its borrower sees it. */
export function BorrowedLoanDetail({ loan }: { loan: BorrowedLoan }) {
	const dates = useDates();
	const { specifications, title, subtitle, strip, note } = loanBook.borrowedLoan({ loan, dates });
	const phase = loanBook.phaseOf(loan, { today: dates.today });
	const isLate = phase === "late";
	// The page of a removed listing does not open for a borrower.
	const hasToolLink = phase !== "closed" && loan.tool.isListed;

	return (
		<>
			<OpenedTitle id={loan.loanId}>{loan.tool.name}</OpenedTitle>
			<ToolHeader tool={loan.tool} specifications={specifications} />
			<DetailSection title={title} note={subtitle}>
				{strip && <DayStrip {...strip} today={dates.today} />}
			</DetailSection>
			{/* A narrow pane puts the buttons of a late loan above the columns, where they are seen first. */}
			{isLate && <BorrowedLoanButtons loan={loan} className="pane-wide:hidden" />}
			<DetailColumns>
				<DetailColumn title={neighborNames.describe(loan.lender)}>
					<LoanFacts loan={loan} email={loan.lender.email}>
						{hasToolLink && (
							<Fact term="Tool">
								<TextLink href={paths.tool(loan.tool.toolId)}>{loan.tool.name}</TextLink>
							</Fact>
						)}
					</LoanFacts>
					<BorrowedLoanButtons loan={loan} className={isLate ? "pane-narrow:hidden" : undefined} />
				</DetailColumn>
				<MessagesColumn activity={loan.activity} />
			</DetailColumns>
			{note && <DetailNote>{note}</DetailNote>}
		</>
	);
}

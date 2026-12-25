"use client";

import { usePaginatedQuery } from "convex/react";
import Link from "next/link";
import { useDates } from "@/components/shell/use-dates";
import { Button } from "@/components/ui/button";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { Heading } from "@/components/ui/heading";
import { LoanLine } from "@/components/ui/loan-table/loan-line";
import { LoanTable } from "@/components/ui/loan-table/loan-table";
import type { LoanMessage } from "@/components/ui/loan-table/types";
import { SkeletonRows } from "@/components/ui/skeleton";
import { loanBook } from "@/lib/loans";
import { APP_ROUTES } from "@/lib/routes/constants";
import { api } from "../../../../convex/_generated/api";
import type { AdminLoan } from "../../../../shared/types";
import { ADMIN_PAGE_SIZES } from "../constants";
import { LOAN_SCREEN } from "./constants";
import { LoadMore } from "./load-more";

/** Every loan there is, newest first, a page at a time. */
export function AllLoans() {
	const { results, status, loadMore } = usePaginatedQuery(
		api.admin.loans,
		{},
		{ initialNumItems: ADMIN_PAGE_SIZES.LOANS },
	);
	const dates = useDates();

	/** A loan's messages as its line takes them, newest first. */
	const messagesOf = ({ activity }: AdminLoan): LoanMessage[] =>
		loanBook
			.activityLines({ activity, dates })
			.map(({ notificationId, sentence, isFailed }) => ({ id: notificationId, sentence, isFailed }));

	if (status === "LoadingFirstPage") return <SkeletonRows label={LOAN_SCREEN.LOADING} />;

	if (results.length === 0 && status === "Exhausted") {
		return (
			<EmptyPane>
				<Heading className="text-title">No loans yet</Heading>
				<p className="mt-3 max-w-md">A loan appears here once a neighbor asks to borrow a tool.</p>
				<ButtonRow className="mt-6">
					<Button asChild>
						<Link href={APP_ROUTES.TOOLS}>Go to Tools</Link>
					</Button>
				</ButtonRow>
			</EmptyPane>
		);
	}

	return (
		<>
			<LoanTable label="All loans">
				{results.map((loan) => {
					const { label, tone } = STATUS_DISPLAY.LOAN[loanBook.statusOf(loan)];

					return (
						<LoanLine
							key={loan.loanId}
							tool={loan.tool}
							borrower={loan.borrower}
							lender={loan.lender}
							dates={dates.short(loan)}
							status={loan.isOverdue ? loanBook.describeLateness(loan.daysOverdue) : label}
							tone={tone}
							messages={messagesOf(loan)}
						/>
					);
				})}
			</LoanTable>
			<LoadMore status={status} onLoadMore={() => loadMore(ADMIN_PAGE_SIZES.LOANS)} />
		</>
	);
}

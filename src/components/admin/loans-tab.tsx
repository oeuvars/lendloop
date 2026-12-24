"use client";

import { usePaginatedQuery } from "convex/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { STATUS_DISPLAY } from "@/components/ui/constants";
import {
	DataTable,
	DataTableBody,
	DataTableCell,
	DataTableHead,
	DataTableHeader,
	DataTableRow,
	DataTableRowHeader,
} from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonRows } from "@/components/ui/skeleton";
import { StatusText } from "@/components/ui/status-text";
import { LoanActivityList } from "@/components/loans/loan-activity-list";
import { loanDates } from "@/lib/dates";
import { loanBook } from "@/lib/loans";
import { APP_ROUTES } from "@/lib/routes/constants";
import { api } from "../../../convex/_generated/api";
import { ADMIN_PAGE_SIZES } from "./constants";
import { LoadMore } from "./load-more";
import { PartyCell } from "./party-cell";

export function LoansTab() {
	const { results, status, loadMore } = usePaginatedQuery(
		api.admin.loans,
		{},
		{ initialNumItems: ADMIN_PAGE_SIZES.LOANS },
	);

	if (status === "LoadingFirstPage") return <SkeletonRows label="Loading loans" />;

	if (results.length === 0 && status === "Exhausted") {
		return (
			<EmptyState
				title="No loans yet"
				action={
					<Button asChild>
						<Link href={APP_ROUTES.TOOLS}>Go to Tools</Link>
					</Button>
				}
			>
				A loan appears here once a neighbor asks to borrow a tool.
			</EmptyState>
		);
	}

	return (
		<>
			<DataTable caption="All loans" isCaptionHidden>
				<DataTableHeader>
					<DataTableRow>
						<DataTableHead>Tool</DataTableHead>
						<DataTableHead>Borrower</DataTableHead>
						<DataTableHead>Lender</DataTableHead>
						<DataTableHead>Dates</DataTableHead>
						<DataTableHead>Status</DataTableHead>
						<DataTableHead>Days late</DataTableHead>
						<DataTableHead>Activity</DataTableHead>
					</DataTableRow>
				</DataTableHeader>
				<DataTableBody>
					{results.map((loan) => {
						const { label, tone } = STATUS_DISPLAY.LOAN[loanBook.statusOf(loan)];

						return (
							<DataTableRow key={loan.loanId}>
								<DataTableRowHeader>
									{/* A cell ignores a minimum width, so the block inside it holds one. */}
									<div className="min-w-32 max-w-56 wrap-anywhere">{loan.tool.name}</div>
								</DataTableRowHeader>
								<PartyCell person={loan.borrower} />
								<PartyCell person={loan.lender} />
								<DataTableCell className="whitespace-nowrap text-data">
									{loanDates.describeRange(loan)}
								</DataTableCell>
								<DataTableCell className="whitespace-nowrap">
									<StatusText tone={tone}>{label}</StatusText>
								</DataTableCell>
								<DataTableCell className="text-data tabular-nums">
									{loan.isOverdue ? loan.daysOverdue : <span className="sr-only">Not late</span>}
								</DataTableCell>
								<DataTableCell>
									{loan.activity.length > 0 && (
										<div className="min-w-56">
											<LoanActivityList activity={loan.activity} />
										</div>
									)}
								</DataTableCell>
							</DataTableRow>
						);
					})}
				</DataTableBody>
			</DataTable>
			<LoadMore status={status} onLoadMore={() => loadMore(ADMIN_PAGE_SIZES.LOANS)} />
		</>
	);
}

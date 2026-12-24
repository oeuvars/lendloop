"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RecordList } from "@/components/ui/record-list";
import { SkeletonRows } from "@/components/ui/skeleton";
import { APP_ROUTES } from "@/lib/routes/constants";
import { api } from "../../../convex/_generated/api";
import { BorrowedLoanRow } from "./borrowed-loan-row";

/** Every request the signed-in person sent, open ones first. */
export function BorrowedLoans() {
	const loans = useQuery(api.loans.mine);

	if (!loans) return <SkeletonRows label="Loading your requests" />;

	if (loans.length === 0) {
		return (
			<EmptyState
				title="No requests yet"
				action={
					<Button asChild>
						<Link href={APP_ROUTES.TOOLS}>Browse tools</Link>
					</Button>
				}
			>
				Find a tool and ask for the days you need it.
			</EmptyState>
		);
	}

	return (
		<RecordList>
			{loans.map((loan) => (
				<BorrowedLoanRow key={loan.loanId} loan={loan} />
			))}
		</RecordList>
	);
}

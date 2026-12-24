"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RecordList } from "@/components/ui/record-list";
import { SkeletonRows } from "@/components/ui/skeleton";
import { APP_ROUTES } from "@/lib/routes/constants";
import { api } from "../../../convex/_generated/api";
import { IncomingLoanRow } from "./incoming-loan-row";

/** Every request for the signed-in person's tools, open ones first. */
export function IncomingLoans() {
	const loans = useQuery(api.loans.incoming);

	if (!loans) return <SkeletonRows label="Loading incoming requests" />;

	if (loans.length === 0) {
		return (
			<EmptyState
				title="No requests for your tools"
				action={
					<Button asChild>
						<Link href={APP_ROUTES.LISTINGS}>List a tool</Link>
					</Button>
				}
			>
				When a neighbor asks to borrow one of your tools, you answer here.
			</EmptyState>
		);
	}

	return (
		<RecordList>
			{loans.map((loan) => (
				<IncomingLoanRow key={loan.loanId} loan={loan} />
			))}
		</RecordList>
	);
}

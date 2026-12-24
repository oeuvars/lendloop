"use client";

import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { reportOutcome } from "@/components/loans/report-outcome";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RecordList, RecordRow } from "@/components/ui/record-list";
import { SkeletonRows } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { neighborNames } from "@/lib/neighbors";
import { APP_ROUTES } from "@/lib/routes/constants";
import { api } from "../../../convex/_generated/api";

export function LendersTab() {
	const lenders = useQuery(api.admin.lenders);
	const markTrusted = useMutation(api.admin.markTrusted).withOptimisticUpdate(
		(store, { userId, isTrustedLender }) => {
			const accounts = store.getQuery(api.admin.lenders, {});
			if (!accounts) return;

			store.setQuery(
				api.admin.lenders,
				{},
				accounts.map((account) => (account.userId === userId ? { ...account, isTrustedLender } : account)),
			);
		},
	);

	if (!lenders) return <SkeletonRows label="Loading lenders" />;

	if (lenders.length === 0) {
		return (
			<EmptyState
				title="No lenders yet"
				action={
					<Button asChild>
						<Link href={APP_ROUTES.TOOLS}>Go to Tools</Link>
					</Button>
				}
			>
				A neighbor appears here once they list a tool.
			</EmptyState>
		);
	}

	return (
		<RecordList>
			{lenders.map((lender) => {
				const name = neighborNames.describe(lender);

				return (
					<RecordRow
						key={lender.userId}
						title={name}
						details={
							<>
								<a
									href={`mailto:${lender.email}`}
									className="min-w-0 normal-case underline underline-offset-4 wrap-anywhere pointer-coarse:-my-3 pointer-coarse:py-3"
								>
									{lender.email}
								</a>
								<span>
									{lender.listingCount} listed {lender.listingCount === 1 ? "tool" : "tools"}
								</span>
							</>
						}
						actions={
							<>
								<span className="text-data">Trusted Lender</span>
								<Switch
									aria-label={`Trusted Lender: ${name}`}
									checked={lender.isTrustedLender}
									onCheckedChange={(isTrustedLender) =>
										void reportOutcome({
											change: markTrusted({ userId: lender.userId, isTrustedLender }),
											done: `${name} is ${isTrustedLender ? "now" : "no longer"} a Trusted Lender.`,
											failed: `The Trusted Lender setting for ${name} was not changed.`,
										})
									}
								/>
							</>
						}
					/>
				);
			})}
		</RecordList>
	);
}

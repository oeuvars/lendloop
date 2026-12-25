"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { OpenedTitle } from "@/components/shell/opened-title";
import { useOpenedId } from "@/components/shell/use-opened-id";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { lenderRoll } from "@/lib/lender-roll";
import { LENDER_WORDS } from "@/lib/lender-roll/constants";
import { APP_ROUTES } from "@/lib/routes/constants";
import { api } from "../../../../convex/_generated/api";
import { LenderDetail } from "./lender-detail";
import { NoLendersExplanation } from "./no-lenders-explanation";

/** What shows beside the list, the same component for the section's address and for a lender's. */
export function OpenedLender() {
	const lenders = useQuery(api.admin.lenders);
	const openedId = useOpenedId(lenders && lenderRoll.queue(lenders).ids);

	if (!lenders) return <DetailSkeleton shape="setting" />;

	// Nothing is opened only while there is nobody to open.
	if (openedId === null) {
		return (
			<EmptyPane>
				<DetailHeader title={LENDER_WORDS.NOTHING_TITLE} size="medium">
					<NoLendersExplanation />
				</DetailHeader>
			</EmptyPane>
		);
	}

	const lender = lenders.find((candidate) => candidate.userId === openedId);
	if (!lender) {
		return (
			<EmptyPane loop="large">
				<OpenedTitle id={openedId}>{LENDER_WORDS.MISSING_TITLE}</OpenedTitle>
				<DetailHeader title={LENDER_WORDS.MISSING_TITLE}>
					<p>They may never have listed a tool, or the link may be wrong.</p>
					<ButtonRow className="mt-6">
						<Button asChild>
							<Link href={APP_ROUTES.ADMIN_LENDERS}>See all lenders</Link>
						</Button>
					</ButtonRow>
				</DetailHeader>
			</EmptyPane>
		);
	}

	return <LenderDetail key={lender.userId} lender={lender} />;
}

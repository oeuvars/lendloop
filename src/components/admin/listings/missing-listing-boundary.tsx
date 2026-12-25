"use client";

import { catchError, type ErrorInfo } from "next/error";
import Link from "next/link";
import { OpenedTitle } from "@/components/shell/opened-title";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { EmptyPane } from "@/components/ui/detail/empty-pane";
import { errorMessages } from "@/lib/errors";
import { APP_ROUTES } from "@/lib/routes/constants";
import { LISTING_SCREEN } from "./constants";

function MissingListing({ openedId }: { openedId: string }, { error }: ErrorInfo) {
	// Every other failure belongs to the boundary of the pane, and through it to the admin gate.
	if (errorMessages.codeOf(error) !== "NOT_FOUND") throw error;

	return (
		<EmptyPane loop="large">
			<OpenedTitle id={openedId}>{LISTING_SCREEN.MISSING_TITLE}</OpenedTitle>
			<DetailHeader title={LISTING_SCREEN.MISSING_TITLE}>
				<p>The link may be wrong.</p>
				<ButtonRow className="mt-6">
					<Button asChild>
						<Link href={APP_ROUTES.ADMIN_LISTINGS}>See all listings</Link>
					</Button>
				</ButtonRow>
			</DetailHeader>
		</EmptyPane>
	);
}

/** Says so when the listing asked for inside it does not exist. */
export const MissingListingBoundary = catchError(MissingListing);

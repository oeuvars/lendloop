"use client";

import { catchError, type ErrorInfo } from "next/error";
import { PaneFailure } from "@/components/shell/pane-boundary";
import { errorMessages } from "@/lib/errors";
import { HOME_WORDS } from "./constants";
import { OfferLayout } from "./offer-layout";

/** The offer without its free tools, after they could not load. */
function FailedOffer({ date }: { date: string }, { error, retry }: ErrorInfo) {
	// The admin gate above the panes explains this refusal.
	if (errorMessages.codeOf(error) === "FORBIDDEN") throw error;

	return (
		<OfferLayout
			date={date}
			free={undefined}
			failure={<PaneFailure title={HOME_WORDS.FREE_FAILURE} error={error} retry={retry} />}
		/>
	);
}

/** Stands around what reads the free tools for an `OfferLayout`, so that the categories stay when it fails. */
export const OfferBoundary = catchError(FailedOffer);

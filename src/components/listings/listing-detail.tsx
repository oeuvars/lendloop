"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { OpenedTitle } from "@/components/shell/opened-title";
import { useDates } from "@/components/shell/use-dates";
import { useIsWide } from "@/components/shell/use-is-wide";
import { ToolHeader } from "@/components/ui/detail/tool-header";
import { APP_ROUTES } from "@/lib/routes/constants";
import { tools } from "@/lib/tools";
import { api } from "../../../convex/_generated/api";
import type { IncomingLoan, Listing } from "../../../shared/types";
import { useListingDrafts } from "./listing-drafts-provider";
import { ListingForm } from "./listing-form";
import { ListingRemoval } from "./listing-removal";

/** One of the person's listings: where the tool is, its form, and its removal. */
export function ListingDetail({
	listing,
	loans,
	canAddPicture,
}: {
	listing: Listing;
	loans: IncomingLoan[];
	canAddPicture: boolean;
}) {
	const edit = useMutation(api.tools.edit);
	const router = useRouter();
	const isWide = useIsWide();
	const dates = useDates();
	const { specifications, removalBlocker } = tools.standingOf(listing, { loans, dates });
	const { toolId, name, isListed } = listing;
	const saved = tools.draftOf(listing);
	const draft = tools.shownDraft(useListingDrafts().draftOf(toolId), saved);

	return (
		<>
			<OpenedTitle id={toolId}>{name}</OpenedTitle>
			<ToolHeader
				// The picture beside the form is the one the form holds.
				tool={isListed ? { name, photo: draft.photo } : listing}
				specifications={specifications}
				picture={isListed ? "beside-form" : "in-header"}
				description={isListed ? undefined : listing.description}
			/>
			{isListed && (
				<ListingForm
					draftKey={toolId}
					saved={saved}
					submitLabel="Save changes"
					sentMessage="Changes saved."
					canAddPicture={canAddPicture}
					send={(fields) => edit({ toolId, ...fields })}
					onCancel={() => {
						// A phone shows one pane, so leaving the form means going back to the list.
						if (!isWide) router.push(APP_ROUTES.LISTINGS, { scroll: false });
					}}
				/>
			)}
			<ListingRemoval listing={listing} blocker={removalBlocker} />
		</>
	);
}

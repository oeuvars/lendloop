"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { usePaneFocus } from "@/components/shell/use-pane-focus";
import { useCategory } from "@/components/tools/use-category";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import { tools } from "@/lib/tools";
import { LISTING_FORM } from "@/lib/tools/constants";
import type { ListingDraft } from "@/lib/tools/types";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { LISTING_DRAFTS } from "./constants";
import { useListingDrafts } from "./listing-drafts-provider";
import { ListingForm } from "./listing-form";
import { ListingPreview } from "./listing-preview";

/** The page that adds a listing. `?category=` in its address chooses the category of a form nothing was typed in. */
export function NewListing() {
	const create = useMutation(api.tools.create);
	const canAddPicture = useQuery(api.photos.isAvailable);
	const draft = useListingDrafts().draftOf(LISTING_DRAFTS.NEW_KEY);
	const category = useCategory();
	const router = useRouter();
	const { focusOpenedPane, focusListLink } = usePaneFocus();

	function openListed({ toolId }: { toolId: Id<"tools"> }) {
		// The pane stands while its page changes, so the focus can rest on it.
		focusOpenedPane();
		router.replace(paths.listing(toolId), { scroll: false });
	}

	function leave() {
		// The button over the list. A phone hides the list here and moves the focus there on its way back.
		focusListLink({ to: APP_ROUTES.LISTING_NEW });
		router.push(APP_ROUTES.LISTINGS, { scroll: false });
	}

	// The form waits for the answer, so that its picture field does not arrive after it.
	if (canAddPicture === undefined) return <DetailSkeleton shape="form" />;

	const saved: ListingDraft = { ...LISTING_FORM.BLANK_DRAFT, category: category ?? "" };
	const shownDraft = tools.shownDraft(draft, saved);

	return (
		<div className="grid gap-10 @min-[48rem]/pane:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] @min-[48rem]/pane:items-start @min-[48rem]/pane:gap-10 @min-[68rem]/pane:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] @min-[68rem]/pane:gap-14">
			<div className="min-w-0">
				<DetailHeader title="List a tool" size="medium" className="pb-6 pane-wide:pb-8">
					<p className="text-small text-ink-muted">Neighbors see it as soon as you list it.</p>
				</DetailHeader>
				<ListingForm
					draftKey={LISTING_DRAFTS.NEW_KEY}
					saved={saved}
					submitLabel="List tool"
					sentMessage="Tool listed."
					canAddPicture={canAddPicture}
					opensFocused
					className="max-w-none"
					// A new listing has no picture to take away, so null is never sent.
					send={({ photo, ...fields }) => create({ ...fields, ...(photo && { photo }) })}
					onSent={openListed}
					onCancel={leave}
				/>
			</div>
			<ListingPreview draft={shownDraft} canAddPicture={canAddPicture} />
		</div>
	);
}

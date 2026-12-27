"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { usePaneFocus } from "@/components/shell/use-pane-focus";
import { useCategory } from "@/components/tools/use-category";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { DetailSkeleton } from "@/components/ui/detail/detail-skeleton";
import { EmptyPicture } from "@/components/ui/detail/empty-picture";
import { PhotoBesideForm } from "@/components/ui/detail/photo-beside-form";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import { LISTING_FORM } from "@/lib/tools/constants";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { LISTING_DRAFTS, UNNAMED_TOOL } from "./constants";
import { useListingDrafts } from "./listing-drafts-provider";
import { ListingForm } from "./listing-form";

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

	return (
		<>
			<DetailHeader
				title="List a tool"
				size="medium"
				className="relative pb-8 pane-wide:pb-12"
				picture={
					draft?.photo && (
						<PhotoBesideForm photo={draft.photo} name={draft.name.trim() || UNNAMED_TOOL.IN_A_SENTENCE} />
					)
				}
			>
				<p className="text-small text-ink-muted">Neighbors see it as soon as you list it.</p>
			</DetailHeader>
			{!draft?.photo && <EmptyPicture />}
			<ListingForm
				draftKey={LISTING_DRAFTS.NEW_KEY}
				saved={{ ...LISTING_FORM.BLANK_DRAFT, category: category ?? "" }}
				submitLabel="List tool"
				sentMessage="Tool listed."
				canAddPicture={canAddPicture}
				opensFocused
				// A new listing has no picture to take away, so null is never sent.
				send={({ photo, ...fields }) => create({ ...fields, ...(photo && { photo }) })}
				onSent={openListed}
				onCancel={leave}
			/>
		</>
	);
}

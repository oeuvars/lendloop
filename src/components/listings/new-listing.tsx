"use client";

import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { usePaneFocus } from "@/components/shell/use-pane-focus";
import { DetailHeader } from "@/components/ui/detail/detail-header";
import { EmptyPicture } from "@/components/ui/detail/empty-picture";
import { paths } from "@/lib/routes";
import { APP_ROUTES } from "@/lib/routes/constants";
import { LISTING_FORM } from "@/lib/tools/constants";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { LISTING_DRAFTS } from "./constants";
import { ListingForm } from "./listing-form";

/** The page that adds a listing. */
export function NewListing() {
	const create = useMutation(api.tools.create);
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

	return (
		<>
			<DetailHeader title="List a tool" size="medium" className="pb-8 pane-wide:pb-12">
				<p className="text-small text-ink-muted">Neighbors see it as soon as you list it.</p>
			</DetailHeader>
			<EmptyPicture />
			<ListingForm
				draftKey={LISTING_DRAFTS.NEW_KEY}
				saved={LISTING_FORM.BLANK_DRAFT}
				submitLabel="List tool"
				sentMessage="Tool listed."
				opensFocused
				send={(fields) => create(fields)}
				onSent={openListed}
				onCancel={leave}
			/>
		</>
	);
}

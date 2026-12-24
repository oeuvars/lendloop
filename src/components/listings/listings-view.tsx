"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { RecordList } from "@/components/ui/record-list";
import { SkeletonRows } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { errorMessages } from "@/lib/errors";
import { tools } from "@/lib/tools";
import { LISTING_FORM } from "@/lib/tools/constants";
import type { ListingDraft } from "@/lib/tools/types";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import type { Listing } from "../../../shared/types";
import { ListingForm } from "./listing-form";
import { ListingRow } from "./listing-row";

/** The person's listings, with the one form that adds or edits them. */
export function ListingsView() {
	const listings = useQuery(api.tools.mine);
	const removeListing = useMutation(api.tools.remove);
	/** The open form. Without a `toolId` it adds a listing. */
	const [form, setForm] = useState<{ toolId?: Id<"tools">; draft: ListingDraft } | null>(null);
	// Kept after the dialog closes, so its words stay while it leaves the screen.
	const [removal, setRemoval] = useState<Listing | null>(null);
	const [isConfirmingRemoval, setIsConfirmingRemoval] = useState(false);
	const formRef = useRef<HTMLFormElement>(null);
	const addButtonRef = useRef<HTMLButtonElement>(null);
	const formOpenerRef = useRef<HTMLElement | null>(null);
	const removalOpenerRef = useRef<HTMLElement | null>(null);

	function openForm({
		toolId,
		draft,
		opener,
	}: {
		toolId?: Id<"tools">;
		draft: ListingDraft;
		opener: HTMLElement;
	}) {
		if (form && form.toolId === toolId) {
			formRef.current?.querySelector("input")?.focus();
			return;
		}

		formOpenerRef.current = opener;
		setForm({ toolId, draft });
	}

	function closeForm() {
		// An opener that has left the page hands focus to the button in the header.
		const opener = formOpenerRef.current;
		(opener?.isConnected ? opener : addButtonRef.current)?.focus();
		setForm(null);
	}

	// The dialog holds focus until it has closed, so focus returns after that render.
	useEffect(() => {
		const opener = removalOpenerRef.current;
		if (isConfirmingRemoval || !opener) return;

		removalOpenerRef.current = null;
		(opener.isConnected ? opener : addButtonRef.current)?.focus();
	}, [isConfirmingRemoval]);

	async function confirmRemoval() {
		if (!removal) return;

		await removeListing({ toolId: removal.toolId });
		if (form?.toolId === removal.toolId) setForm(null);
		toast.message("Listing removed.");
	}

	return (
		<>
			<PageHeader
				title="My listings"
				actions={
					<Button
						ref={addButtonRef}
						type="button"
						onClick={(event) =>
							openForm({ draft: LISTING_FORM.BLANK_DRAFT, opener: event.currentTarget })
						}
					>
						List a tool
					</Button>
				}
			>
				Tools you lend to neighbors.
			</PageHeader>

			{form && (
				<ListingForm
					key={form.toolId ?? "new"}
					ref={formRef}
					toolId={form.toolId}
					initialDraft={form.draft}
					onClose={closeForm}
				/>
			)}

			{listings === undefined ? (
				<SkeletonRows label="Loading your listings" className="mt-8" />
			) : listings.length > 0 ? (
				<RecordList className="mt-8">
					{tools.listedFirst(listings).map((listing) => (
						<ListingRow
							key={listing.toolId}
							listing={listing}
							onEdit={(opener) => {
								const { toolId, name, category, condition, description } = listing;
								openForm({ toolId, draft: { name, category, condition, description }, opener });
							}}
							onRemove={(opener) => {
								removalOpenerRef.current = opener;
								setRemoval(listing);
								setIsConfirmingRemoval(true);
							}}
						/>
					))}
				</RecordList>
			) : (
				!form && (
					<EmptyState
						className="mt-8"
						title="You have not listed a tool"
						action={
							<Button
								type="button"
								variant="secondary"
								onClick={(event) =>
									openForm({ draft: LISTING_FORM.BLANK_DRAFT, opener: event.currentTarget })
								}
							>
								List your first tool
							</Button>
						}
					>
						Add one and your neighbors can ask to borrow it.
					</EmptyState>
				)
			)}

			{/* Outside the rows, because a removed row loses its actions while the dialog is still open. */}
			<ConfirmDialog
				isOpen={isConfirmingRemoval}
				onOpenChange={setIsConfirmingRemoval}
				title={`Remove ${removal?.name}?`}
				description="Neighbors will no longer see it, and open requests for it will be declined."
				confirmLabel="Remove listing"
				confirmVariant="destructive-solid"
				onConfirm={confirmRemoval}
				describeError={(error) => errorMessages.describe(error)}
				className="wrap-anywhere"
			/>
		</>
	);
}

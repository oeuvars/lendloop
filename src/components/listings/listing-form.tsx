"use client";

import { startTransition, useEffect, useRef, useState, type SubmitEvent } from "react";
import { flushSync } from "react-dom";
import { DESK_LAYOUT } from "@/components/shell/constants";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/detail/button-row";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { errorMessages } from "@/lib/errors";
import { CONDITION_DISPLAY } from "@/lib/tool-facts/constants";
import { tools } from "@/lib/tools";
import type { ListingDraft, ListingFields } from "@/lib/tools/types";
import { LISTING_LIMITS, TOOL } from "../../../shared/constants";
import { useListingDrafts } from "./listing-drafts-provider";
import type { DraftKey } from "./types";

/**
 * The form of one listing, new or not. It shows `saved` until something is typed, so a live update
 * reaches an untouched form and never replaces typed text.
 */
export function ListingForm<Result>({
	draftKey,
	saved,
	submitLabel,
	sentMessage,
	opensFocused = false,
	send,
	onSent,
	onCancel,
}: {
	draftKey: DraftKey;
	saved: ListingDraft;
	submitLabel: string;
	/** The message at the foot after a success. */
	sentMessage: string;
	/** Puts the focus in the name each time the page shows on a wide window. */
	opensFocused?: boolean;
	send: (listing: ListingFields) => Promise<Result>;
	/** Runs after a success, only while the person is still looking at the form. */
	onSent?: (result: Result) => void;
	onCancel: () => void;
}) {
	const drafts = useListingDrafts();
	const nameRef = useRef<HTMLInputElement>(null);
	const [hasTriedToSave, setHasTriedToSave] = useState(false);
	const [refusal, setRefusal] = useState<string | null>(null);

	const draft = drafts.draftOf(draftKey) ?? saved;
	const isSending = drafts.isSending(draftKey);
	const { listing, problems } = tools.checkDraft(draft);
	const shownProblems = hasTriedToSave ? problems : {};

	// The width is read as the page shows, and not from `useIsWide()`, so that a window which is made wider
	// does not move the focus.
	useEffect(() => {
		if (!opensFocused || !window.matchMedia(DESK_LAYOUT.WIDE_QUERY).matches) return;

		nameRef.current?.focus({ preventScroll: true });
	}, [opensFocused]);

	function change(changes: Partial<ListingDraft>) {
		drafts.change(draftKey, { changes, saved });
		setRefusal(null);
	}

	async function save(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = event.currentTarget;
		// The errors are drawn at once, so that the wrong fields are marked before the focus looks for one.
		flushSync(() => setHasTriedToSave(true));
		if (isSending) return;
		if (!listing) {
			form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
			return;
		}

		const sent = draft;
		setRefusal(null);
		drafts.startSending(draftKey);
		try {
			const result = await send(listing);
			toast.message(sentMessage);
			// One commit with wherever `onSent` goes, so the emptied form of a new listing never shows.
			startTransition(() => {
				drafts.stopSending(draftKey, { sent });
				setHasTriedToSave(false);
				// A page the person left has no rectangles, and neither has a form that is gone.
				if (form.getClientRects().length) onSent?.(result);
			});
		} catch (error) {
			drafts.stopSending(draftKey);
			const reason = errorMessages.describe(error);
			if (form.getClientRects().length) setRefusal(reason);
			else toast.error(`${saved.name || listing.name} was not saved. ${reason}`);
		}
	}

	function cancel() {
		startTransition(() => {
			drafts.drop(draftKey);
			setHasTriedToSave(false);
			setRefusal(null);
			onCancel();
		});
	}

	return (
		// Positioned, so that it paints above a picture beside it.
		<form noValidate onSubmit={save} className="relative flex flex-col gap-5 pane-wide:max-w-85">
			<Field
				label="Tool name"
				hint={<span className="pane-narrow:hidden">What a neighbor would search for</span>}
				error={shownProblems.name}
			>
				<TextField
					ref={nameRef}
					value={draft.name}
					maxLength={LISTING_LIMITS.NAME_MAX_LENGTH}
					onChange={(event) => change({ name: event.target.value })}
				/>
			</Field>
			<div className="grid grid-cols-2 gap-4">
				<Field label="Category" error={shownProblems.category}>
					<Select
						value={draft.category}
						onValueChange={(value) => {
							// The menu can report an empty value on its own, which must not clear a choice.
							const category = tools.categoryFrom(value);
							if (category) change({ category });
						}}
					>
						<SelectTrigger>
							<SelectValue placeholder="Choose one" />
						</SelectTrigger>
						<SelectContent>
							{TOOL.CATEGORIES.map((category) => (
								<SelectItem key={category} value={category}>
									{CATEGORY_DISPLAY.NAMES[category]}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</Field>
				<Field label="Condition" error={shownProblems.condition}>
					<Select
						value={draft.condition}
						onValueChange={(value) => {
							const condition = tools.conditionFrom(value);
							if (condition) change({ condition });
						}}
					>
						<SelectTrigger>
							<SelectValue placeholder="Choose one" />
						</SelectTrigger>
						<SelectContent>
							{TOOL.CONDITIONS.map((condition) => (
								<SelectItem key={condition} value={condition}>
									{CONDITION_DISPLAY.NAMES[condition]}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</Field>
			</div>
			<Field label="Description" error={shownProblems.description} isOptional>
				<Textarea
					value={draft.description}
					placeholder="What to know before borrowing"
					maxLength={LISTING_LIMITS.DESCRIPTION_MAX_LENGTH}
					onChange={(event) => change({ description: event.target.value })}
				/>
			</Field>
			{refusal && (
				<Notice tone="alert" title="This was not saved">
					{refusal}
				</Notice>
			)}
			<ButtonRow className="mt-1">
				<Button type="submit" isPending={isSending}>
					{submitLabel}
				</Button>
				<Button type="button" variant="secondary" disabled={isSending} onClick={cancel}>
					Cancel
				</Button>
			</ButtonRow>
		</form>
	);
}

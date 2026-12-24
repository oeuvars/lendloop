"use client";

import { useMutation } from "convex/react";
import { useId, useState, type ComponentProps, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { errorMessages } from "@/lib/errors";
import { tools } from "@/lib/tools";
import { CONDITION_DISPLAY } from "@/lib/tools/constants";
import type { ListingDraft } from "@/lib/tools/types";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { LISTING_LIMITS, TOOL } from "../../../shared/constants";

/**
 * Adds a listing, or edits the one named by `toolId`. It reads `initialDraft` once, so a live
 * update cannot replace what has been typed.
 */
export function ListingForm({
	toolId,
	initialDraft,
	onClose,
	ref,
}: {
	toolId?: Id<"tools">;
	initialDraft: ListingDraft;
	onClose: () => void;
	ref?: ComponentProps<"form">["ref"];
}) {
	const create = useMutation(api.tools.create);
	const edit = useMutation(api.tools.edit);
	const headingId = useId();
	const [draft, setDraft] = useState(initialDraft);
	const [hasTriedToSave, setHasTriedToSave] = useState(false);
	const [isPending, setIsPending] = useState(false);
	const [refusal, setRefusal] = useState<string | null>(null);

	const { listing, problems } = tools.checkDraft(draft);
	const shownProblems = hasTriedToSave ? problems : {};

	function change(changes: Partial<ListingDraft>) {
		setDraft((current) => ({ ...current, ...changes }));
		setRefusal(null);
	}

	async function save(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		setHasTriedToSave(true);
		if (isPending || !listing) return;

		const form = event.currentTarget;
		setIsPending(true);
		setRefusal(null);
		try {
			if (toolId) await edit({ toolId, ...listing });
			else await create(listing);
			toast.message(toolId ? "Changes saved." : "Tool listed.");
			// Another form may have taken this one's place while it was saving.
			if (form.isConnected) onClose();
		} catch (error) {
			if (form.isConnected) setRefusal(errorMessages.describe(error));
			else toast.error(errorMessages.describe(error));
		}
		setIsPending(false);
	}

	return (
		<form
			ref={ref}
			noValidate
			onSubmit={save}
			aria-labelledby={headingId}
			className="mt-8 flex max-w-md flex-col gap-5"
		>
			<h2 id={headingId} className="text-heading wrap-anywhere">
				{toolId ? `Edit ${initialDraft.name}` : "List a tool"}
			</h2>
			<Field label="Tool name" hint="What a neighbor would search for." error={shownProblems.name}>
				<TextField
					autoFocus
					value={draft.name}
					maxLength={LISTING_LIMITS.NAME_MAX_LENGTH}
					onChange={(event) => change({ name: event.target.value })}
				/>
			</Field>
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
						<SelectValue placeholder="Choose a category" />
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
						<SelectValue placeholder="Choose a condition" />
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
			<Field
				label="Description"
				hint="What to know before borrowing."
				error={shownProblems.description}
				isOptional
			>
				<Textarea
					value={draft.description}
					maxLength={LISTING_LIMITS.DESCRIPTION_MAX_LENGTH}
					onChange={(event) => change({ description: event.target.value })}
				/>
			</Field>
			{refusal && (
				<Notice tone="alert" title="This was not saved">
					{refusal}
				</Notice>
			)}
			<div className="flex flex-wrap gap-3">
				<Button type="submit" isPending={isPending}>
					{toolId ? "Save changes" : "List tool"}
				</Button>
				<Button type="button" variant="secondary" disabled={isPending} onClick={onClose}>
					Cancel
				</Button>
			</div>
		</form>
	);
}

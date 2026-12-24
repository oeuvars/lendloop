"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { LISTING_LIMITS, TOOL } from "../../../shared/constants";
import { CONDITION_DISPLAY } from "./constants";
import { pause } from "./pause";
import type { SpecimenTheme } from "./types";

/** The form for a new listing. It opens with two errors so both can be seen. */
export function ListingForm({ toasterId }: { toasterId: SpecimenTheme }) {
	const [name, setName] = useState("Dr");
	const [category, setCategory] = useState<string>("power-tools");
	const [condition, setCondition] = useState("");
	const [description, setDescription] = useState("18 V, two batteries and a charger.");
	const [hasTriedToSave, setHasTriedToSave] = useState(true);
	const [isPending, setIsPending] = useState(false);

	const isNameShort = name.trim().length < LISTING_LIMITS.NAME_MIN_LENGTH;
	const nameError =
		hasTriedToSave && isNameShort ? `Use at least ${LISTING_LIMITS.NAME_MIN_LENGTH} characters.` : undefined;
	const conditionError = hasTriedToSave && !condition ? "Choose a condition." : undefined;

	async function save(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		setHasTriedToSave(true);
		if (isPending || isNameShort || !condition) return;

		setIsPending(true);
		await pause();
		setIsPending(false);
		toast.message("Listing saved.", { toasterId });
	}

	return (
		<form noValidate onSubmit={save} className="flex max-w-md flex-col gap-5">
			<Field label="Tool name" hint="What a neighbor would search for." error={nameError}>
				<TextField
					value={name}
					maxLength={LISTING_LIMITS.NAME_MAX_LENGTH}
					onChange={(event) => setName(event.target.value)}
				/>
			</Field>
			<Field label="Category">
				<Select value={category} onValueChange={setCategory}>
					<SelectTrigger>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{TOOL.CATEGORIES.map((option) => (
							<SelectItem key={option} value={option}>
								{CATEGORY_DISPLAY.NAMES[option]}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</Field>
			<Field label="Condition" error={conditionError}>
				<Select value={condition} onValueChange={setCondition}>
					<SelectTrigger>
						<SelectValue placeholder="Choose a condition" />
					</SelectTrigger>
					<SelectContent>
						{TOOL.CONDITIONS.map((option) => (
							<SelectItem key={option} value={option}>
								{CONDITION_DISPLAY.NAMES[option]}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</Field>
			<Field label="Description" hint="What to know before borrowing." isOptional>
				<Textarea
					value={description}
					maxLength={LISTING_LIMITS.DESCRIPTION_MAX_LENGTH}
					onChange={(event) => setDescription(event.target.value)}
				/>
			</Field>
			<Button type="submit" isPending={isPending} className="self-start">
				Save listing
			</Button>
		</form>
	);
}

"use client";

import { classNames } from "@/components/ui/class-names";
import { CategoryGlyph } from "@/components/ui/tool/category-glyph";
import { PhotoPicture } from "@/components/ui/tool/photo-picture";
import { RenderPicture } from "@/components/ui/tool/render-picture";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { toolRenders } from "@/lib/renders";
import { CONDITION_DISPLAY } from "@/lib/tool-facts/constants";
import { tools } from "@/lib/tools";
import type { ListingDraft } from "@/lib/tools/types";
import { LISTING_LIMITS } from "../../../shared/constants";

/** One line of the readiness checklist beside the new-listing form. */
function ChecklistRow({
	isDone,
	label,
	note,
}: {
	isDone: boolean;
	label: string;
	note: string;
}) {
	return (
		<li className="flex items-start justify-between gap-4 border-t py-3">
			<span className="flex items-center gap-2.5 text-body">
				<span
					aria-hidden="true"
					className={classNames(
						"size-2 shrink-0 rounded-full border transition-[background-color,border-color,scale] duration-150 ease-(--ease-ui) motion-reduce:transition-[background-color,border-color]",
						isDone ? "border-ink bg-ink motion-safe:scale-100" : "border-ink-muted bg-transparent motion-safe:scale-90",
					)}
				/>
				<span className="sr-only">{isDone ? "Done: " : "Missing: "}</span>
				<span className={classNames("transition-[color] duration-150 ease-(--ease-ui)", isDone ? "text-ink" : "text-ink-muted")}>{label}</span>
			</span>
			<span className="text-right text-data-small text-ink-muted">{note}</span>
		</li>
	);
}

/**
 * Live neighbor preview and readiness checklist beside the new-listing form, filling the pane with
 * honest feedback as the person types.
 */
export function ListingPreview({
	draft,
	canAddPicture,
}: {
	draft: ListingDraft;
	canAddPicture: boolean;
}) {
	const name = draft.name.trim();
	const description = draft.description.trim();
	const category = tools.categoryFrom(draft.category);
	const condition = tools.conditionFrom(draft.condition);
	const render = name ? toolRenders.find(name) : null;
	const hasName =
		name.length >= LISTING_LIMITS.NAME_MIN_LENGTH && name.length <= LISTING_LIMITS.NAME_MAX_LENGTH;
	const hasCategoryAndCondition = category !== undefined && condition !== undefined;
	const hasDescription = description.length > 0;
	const hasPicture = draft.photo !== null || render !== null;

	const facts = [
		category ? CATEGORY_DISPLAY.NAMES[category] : null,
		condition ? CONDITION_DISPLAY.NAMES[condition] : null,
	]
		.filter((part): part is string => part !== null)
		.join(", ");

	return (
		<aside
			data-slot="listing-preview"
			aria-label="Preview"
			className="hidden min-w-0 flex-col @min-[48rem]/pane:flex"
		>
			<p className="text-data-small text-ink-muted">Preview</p>
			<div className="mt-3 overflow-hidden rounded-panel bg-surface p-6">
				<div className="flex h-52 w-full items-center justify-center overflow-hidden rounded-panel bg-surface-raised/60 p-5 @min-[68rem]/pane:h-68">
					{draft.photo ? (
						<PhotoPicture
							photo={draft.photo}
							size="large"
							className="size-full object-contain"
						/>
					) : render ? (
						<RenderPicture
							render={render}
							sizes="(min-width: 64rem) 24rem, 45vw"
							className="size-full object-contain select-none"
						/>
					) : (
						<div className="flex flex-col items-center gap-3 text-ink-muted">
							<CategoryGlyph
								category={category ?? "other"}
								className="size-16 [&>path]:[vector-effect:non-scaling-stroke]"
							/>
							<span className="text-data-small">
								{canAddPicture ? "No picture yet" : "Category icon"}
							</span>
						</div>
					)}
				</div>
				<div className="mt-5 flex items-start justify-between gap-3">
					<div className="min-w-0">
						<p
							className={classNames(
								"wrap-anywhere text-heading font-title @min-[68rem]/pane:text-title",
								!name && "text-ink-muted",
							)}
						>
							{name || "Your tool name"}
						</p>
						<p className="mt-1.5 text-data-small text-ink-muted">
							{facts || "Choose a category and condition"}
						</p>
					</div>
					<span className="shrink-0 self-start rounded-label bg-surface-raised px-2 py-1 text-data-small text-ink">
						Available
					</span>
				</div>
				{description && (
					<p className="mt-4 line-clamp-3 wrap-anywhere text-body text-ink-muted">{description}</p>
				)}
			</div>
			<ul className="mt-6 border-b">
				<ChecklistRow
					isDone={hasName}
					label="Name"
					note={`${LISTING_LIMITS.NAME_MIN_LENGTH} to ${LISTING_LIMITS.NAME_MAX_LENGTH} chars`}
				/>
				<ChecklistRow
					isDone={hasCategoryAndCondition}
					label="Category and condition"
					note={hasCategoryAndCondition ? "Set" : "Required"}
				/>
				<ChecklistRow
					isDone={hasDescription}
					label="Description"
					note={hasDescription ? "Added" : "Optional"}
				/>
				{canAddPicture && (
					<ChecklistRow
						isDone={hasPicture}
						label="Picture"
						note={draft.photo ? "Photo" : render ? "Studio render" : "Optional"}
					/>
				)}
			</ul>
			<p className="mt-4 max-w-md text-pretty text-small text-ink-muted">
				You answer every request yourself. A borrower sees your email only after you approve.
			</p>
		</aside>
	);
}

"use client";

import type { ComponentProps } from "react";
import type { ToolPhoto, ToolSummary } from "../../../../shared/types";
import { classNames } from "../class-names";
import { CategoryGlyph } from "./category-glyph";
import { PhotoPicture } from "./photo-picture";
import { RenderPicture } from "./render-picture";
import { useToolPicture } from "./use-tool-picture";

function Disc({ className, ...props }: ComponentProps<"span">) {
	return (
		<span
			className={classNames(
				"grid size-10 shrink-0 place-items-center rounded-full border border-transparent text-ink",
				className,
			)}
			{...props}
		/>
	);
}

/** The circle that opens a row about a tool: its picture, or its category's drawing. */
export function ToolDisc({
	tool,
	className,
	...props
}: Omit<ComponentProps<"span">, "children"> & {
	tool: Pick<ToolSummary, "name" | "category" | "photo">;
}) {
	const { picture, reportFailure } = useToolPicture(tool);

	return (
		<Disc
			data-slot="tool-disc"
			className={classNames(
				"bg-(--lift,var(--surface-raised))",
				// A photo fills the whole circle, so no ground shows around it.
				picture?.kind === "photo" && "border-0",
				className,
			)}
			{...props}
		>
			{picture?.kind === "photo" ? (
				<PhotoPicture
					photo={picture.photo}
					size="small"
					onError={() => reportFailure(picture.photo.small)}
					className="size-10 rounded-full object-cover"
				/>
			) : picture ? (
				// The files keep a clear margin, so 30px draws a tool about as large as the 28px of the design.
				<RenderPicture render={picture.render} sizes="30px" className="size-7.5 object-contain" />
			) : (
				<CategoryGlyph category={tool.category} />
			)}
		</Disc>
	);
}

/**
 * The circle of a row about a tool that is not listed yet: the photo chosen for it, or an empty dashed
 * ring while it has none.
 */
export function DraftDisc({
	photo,
	className,
	...props
}: Omit<ComponentProps<"span">, "children"> & { photo?: ToolPhoto | null }) {
	return (
		<Disc
			data-slot="draft-disc"
			className={classNames(photo ? "border-0" : "border-dashed border-ink-muted", className)}
			{...props}
		>
			{photo && <PhotoPicture photo={photo} size="small" className="size-10 rounded-full object-cover" />}
		</Disc>
	);
}

"use client";

import type { ComponentProps } from "react";
import type { ToolSummary } from "../../../../shared/types";
import { classNames } from "../class-names";
import { CategoryGlyph } from "./category-glyph";
import { PhotoPicture } from "./photo-picture";
import { RenderPicture } from "./render-picture";
import { useToolPicture } from "./use-tool-picture";

/** A tool's picture in a 112px box, or its category's drawing in the same box. */
export function ToolPicture({
	tool,
	className,
	...props
}: Omit<ComponentProps<"span">, "children"> & {
	tool: Pick<ToolSummary, "name" | "category" | "photo">;
}) {
	const { picture, reportFailure } = useToolPicture(tool);

	return (
		<span
			data-slot="tool-picture"
			className={classNames("grid size-28 shrink-0 place-items-center text-ink", className)}
			{...props}
		>
			{picture?.kind === "photo" ? (
				<PhotoPicture
					photo={picture.photo}
					size="small"
					onError={() => reportFailure(picture.photo.small)}
					className="size-28 object-cover"
				/>
			) : picture ? (
				<RenderPicture render={picture.render} sizes="112px" className="size-28 object-contain" />
			) : (
				<CategoryGlyph category={tool.category} className="size-11" />
			)}
		</span>
	);
}

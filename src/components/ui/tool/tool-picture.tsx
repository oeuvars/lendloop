"use client";

import type { ComponentProps } from "react";
import type { ToolSummary } from "../../../../shared/types";
import { classNames } from "../class-names";
import { CategoryGlyph } from "./category-glyph";
import { PhotoPicture } from "./photo-picture";
import { RenderPicture } from "./render-picture";
import { useToolPicture } from "./use-tool-picture";

/**
 * A tool's picture in a box for a list, 112px unless `className` sizes it, or its category's drawing in the
 * same box. A photo is cropped to the box.
 */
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
			className={classNames("grid h-28 w-28 shrink-0 grid-cols-1 grid-rows-1 place-items-center text-ink", className)}
			{...props}
		>
			{picture?.kind === "photo" ? (
				<PhotoPicture
					photo={picture.photo}
					size="small"
					onError={() => reportFailure(picture.photo.small)}
					className="size-full object-cover"
				/>
			) : picture ? (
				<RenderPicture render={picture.render} sizes="112px" className="size-full object-contain" />
			) : (
				<CategoryGlyph category={tool.category} className="size-11" />
			)}
		</span>
	);
}

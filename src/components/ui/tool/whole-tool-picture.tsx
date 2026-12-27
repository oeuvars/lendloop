"use client";

import type { ComponentProps } from "react";
import type { ToolSummary } from "../../../../shared/types";
import { classNames } from "../class-names";
import { CategoryGlyph } from "./category-glyph";
import { PhotoPicture } from "./photo-picture";
import { RenderPicture } from "./render-picture";
import { useToolPicture } from "./use-tool-picture";

/**
 * The width at which a picture of this shape fits the box around it. The image is then exactly as large as
 * what it draws, so a photo's hairline and ground lie on the photo and not on the box.
 */
function fittedWidth({ width, height }: { width: number; height: number }) {
	return `100cqw, 100cqh * ${(width / height).toFixed(4)}`;
}

/**
 * The whole of a tool's picture, never cropped, as large as the box that `className` sizes allows, and a
 * photo never larger than its file. `className` also places it in the box, with `items-*` and
 * `justify-items-*`, or else it stands in the middle. A tool without a picture shows its category's drawing.
 * It says nothing to a screen reader, because the name stands beside it. `sizes` says how wide a render is
 * drawn, which picks the file.
 */
export function WholeToolPicture({
	tool,
	sizes,
	className,
	...props
}: Omit<ComponentProps<"span">, "children"> & {
	tool: Pick<ToolSummary, "name" | "category" | "photo">;
	sizes: string;
}) {
	const { picture, reportFailure } = useToolPicture(tool);

	return (
		<span
			data-slot="whole-tool-picture"
			aria-hidden="true"
			className={classNames(
				"grid grid-cols-1 grid-rows-1 items-center justify-items-center text-ink [container-type:size]",
				className,
			)}
			{...props}
		>
			{picture?.kind === "photo" ? (
				<PhotoPicture
					photo={picture.photo}
					size="large"
					onError={() => reportFailure(picture.photo.large)}
					style={{ width: `min(${picture.photo.width}px, ${fittedWidth(picture.photo)})` }}
					className="h-auto"
				/>
			) : picture ? (
				<RenderPicture
					render={picture.render}
					sizes={sizes}
					style={{ width: `min(${fittedWidth(picture.render)})` }}
					className="h-auto max-w-none select-none"
				/>
			) : (
				<CategoryGlyph
					category={tool.category}
					// The line keeps its width however large the drawing is.
					className="h-[60cqh] w-auto text-ink-muted [&>path]:[vector-effect:non-scaling-stroke]"
				/>
			)}
		</span>
	);
}

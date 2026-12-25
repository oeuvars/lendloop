import type { ComponentProps } from "react";
import { toolRenders } from "@/lib/renders";
import type { ToolSummary } from "../../../../shared/types";
import { classNames } from "../class-names";
import { CategoryGlyph } from "./category-glyph";
import { RenderPicture } from "./render-picture";

/** A tool's picture in a 112px box, or its category's drawing in the same box. */
export function ToolPicture({
	tool,
	className,
	...props
}: Omit<ComponentProps<"span">, "children"> & { tool: Pick<ToolSummary, "name" | "category"> }) {
	const render = toolRenders.find(tool.name);

	return (
		<span
			data-slot="tool-picture"
			className={classNames("grid size-28 shrink-0 place-items-center text-ink", className)}
			{...props}
		>
			{render ? (
				<RenderPicture render={render} sizes="112px" className="size-28 object-contain" />
			) : (
				<CategoryGlyph category={tool.category} className="size-11" />
			)}
		</span>
	);
}

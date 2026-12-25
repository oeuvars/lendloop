import type { ComponentProps } from "react";
import type { ToolCategory } from "../../../../shared/types";
import { classNames } from "../class-names";
import { CATEGORY_GLYPH } from "./constants";

/** The drawing of a category, 22px unless `className` sizes it. Decorative: name the tool beside it. */
export function CategoryGlyph({
	category,
	className,
	...props
}: ComponentProps<"svg"> & { category: ToolCategory }) {
	return (
		<svg
			data-slot="category-glyph"
			viewBox={`0 0 ${CATEGORY_GLYPH.GRID} ${CATEGORY_GLYPH.GRID}`}
			width={CATEGORY_GLYPH.SIZE}
			height={CATEGORY_GLYPH.SIZE}
			fill="none"
			stroke="currentColor"
			strokeWidth={CATEGORY_GLYPH.STROKE_WIDTH}
			strokeLinecap="butt"
			strokeLinejoin="miter"
			aria-hidden="true"
			focusable="false"
			className={classNames("shrink-0", className)}
			{...props}
		>
			<path d={CATEGORY_GLYPH.PATHS[category]} />
		</svg>
	);
}

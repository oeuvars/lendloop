import type { ComponentProps } from "react";
import { toolRenders } from "@/lib/renders";
import type { ToolSummary } from "../../../../shared/types";
import { classNames } from "../class-names";
import { CategoryGlyph } from "./category-glyph";
import { RenderPicture } from "./render-picture";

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
}: Omit<ComponentProps<"span">, "children"> & { tool: Pick<ToolSummary, "name" | "category"> }) {
	const render = toolRenders.find(tool.name);

	return (
		<Disc
			data-slot="tool-disc"
			className={classNames("bg-(--lift,var(--surface-raised))", className)}
			{...props}
		>
			{render ? (
				// The files keep a clear margin, so 30px draws a tool about as large as the 28px of the design.
				<RenderPicture render={render} sizes="30px" className="size-7.5 object-contain" />
			) : (
				<CategoryGlyph category={tool.category} />
			)}
		</Disc>
	);
}

/** The circle of a row about a tool that is not listed yet. */
export function EmptyDisc({ className, ...props }: Omit<ComponentProps<"span">, "children">) {
	return (
		<Disc data-slot="empty-disc" className={classNames("border-dashed border-ink-muted", className)} {...props} />
	);
}

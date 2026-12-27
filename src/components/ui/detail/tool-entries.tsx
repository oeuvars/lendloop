import type { ComponentProps } from "react";
import type { ToolSummary } from "../../../../shared/types";
import { classNames } from "../class-names";
import { Skeleton } from "../skeleton";
import { ToolPicture } from "../tool/tool-picture";

/** A picture and the words beside it, over a rule. Words that run long make it higher. */
function Entry({ className, ...props }: ComponentProps<"li">) {
	return (
		<li
			className={classNames("grid min-h-37 grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 border-b", className)}
			{...props}
		/>
	);
}

/** Tools with their pictures, in one column, and in two in a wide pane. */
export function ToolEntries({ className, ...props }: ComponentProps<"ul">) {
	return (
		<ul
			data-slot="tool-entries"
			className={classNames("grid grid-cols-1 gap-x-16 pane-wide:grid-cols-2", className)}
			{...props}
		/>
	);
}

/** One tool of `ToolEntries`: its picture, its name and two lines about it. */
export function ToolEntry({
	tool,
	facts,
	availability,
	...props
}: Omit<ComponentProps<"li">, "children"> & {
	tool: Pick<ToolSummary, "name" | "category" | "photo">;
	facts: string;
	availability: string;
}) {
	return (
		<Entry data-slot="tool-entry" {...props}>
			<ToolPicture tool={tool} />
			<p className="grid min-w-0 gap-0.5 wrap-anywhere">
				<span className="text-heading">{tool.name}</span>
				<span className="text-data-small text-ink-muted">{facts}</span>
				<span className="text-data-small">{availability}</span>
			</p>
		</Entry>
	);
}

/**
 * Stands where a `ToolEntry` will be. Screen readers would count it as a tool, so hide the list it is in
 * from them.
 */
export function ToolEntrySkeleton(props: Omit<ComponentProps<"li">, "children">) {
	return (
		<Entry data-slot="tool-entry-skeleton" {...props}>
			<Skeleton className="size-28" />
			<div className="grid gap-2">
				<Skeleton className="h-4 w-36 max-w-full" />
				<Skeleton className="h-2.5 w-30.25 max-w-full" />
				<Skeleton className="h-2.5 w-17.25 max-w-full" />
			</div>
		</Entry>
	);
}

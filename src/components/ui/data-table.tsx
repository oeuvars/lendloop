"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { classNames } from "./class-names";

/**
 * A table with a caption. When it is wider than its place it scrolls sideways, and the
 * scrolling box becomes a focusable region named by the caption.
 */
export function DataTable({
	caption,
	isCaptionHidden = false,
	className,
	children,
	...props
}: ComponentProps<"table"> & {
	caption: ReactNode;
	/** Keeps the caption for screen readers only, for a table that already has a heading. */
	isCaptionHidden?: boolean;
}) {
	const captionId = useId();
	const containerRef = useRef<HTMLDivElement>(null);
	const [isOverflowing, setIsOverflowing] = useState(false);

	useEffect(() => {
		const container = containerRef.current;
		const table = container?.firstElementChild;
		if (!container || !table) return;

		const observer = new ResizeObserver(() => setIsOverflowing(container.scrollWidth > container.clientWidth));
		observer.observe(container);
		observer.observe(table);
		return () => observer.disconnect();
	}, []);

	return (
		<div
			data-slot="data-table-container"
			ref={containerRef}
			className="relative w-full overflow-x-auto"
			{...(isOverflowing && { role: "region", "aria-labelledby": captionId, tabIndex: 0 })}
		>
			<table data-slot="data-table" className={classNames("w-full border-collapse text-left", className)} {...props}>
				<caption
					data-slot="data-table-caption"
					id={captionId}
					className={isCaptionHidden ? "sr-only" : "pb-3 text-left text-data"}
				>
					{caption}
				</caption>
				{children}
			</table>
		</div>
	);
}

export function DataTableHeader(props: ComponentProps<"thead">) {
	return <thead data-slot="data-table-header" {...props} />;
}

export function DataTableBody(props: ComponentProps<"tbody">) {
	return <tbody data-slot="data-table-body" {...props} />;
}

export function DataTableRow(props: ComponentProps<"tr">) {
	return <tr data-slot="data-table-row" {...props} />;
}

/** A column heading. */
export function DataTableHead({ className, ...props }: ComponentProps<"th">) {
	return (
		<th
			data-slot="data-table-head"
			scope="col"
			className={classNames(
				"whitespace-nowrap border-b border-ink py-2 pr-6 text-left align-bottom text-data font-normal text-ink-muted last:pr-0",
				className,
			)}
			{...props}
		/>
	);
}

/** The cell that names its row. */
export function DataTableRowHeader({ className, ...props }: ComponentProps<"th">) {
	return (
		<th
			data-slot="data-table-row-header"
			scope="row"
			className={classNames("border-b py-4 pr-6 text-left align-baseline text-body font-normal last:pr-0", className)}
			{...props}
		/>
	);
}

export function DataTableCell({ className, ...props }: ComponentProps<"td">) {
	return (
		<td
			data-slot="data-table-cell"
			className={classNames("border-b py-4 pr-6 align-baseline text-body last:pr-0", className)}
			{...props}
		/>
	);
}

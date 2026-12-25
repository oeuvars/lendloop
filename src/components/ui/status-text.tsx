import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import type { StatusTone } from "./types";
import { VoltLabel } from "./volt-label";

/**
 * A status written out in data type. `pending` sets it on a volt block whose text lines up with the
 * text around it. Take the words and tone from `STATUS_DISPLAY` in `./constants`.
 */
export function StatusText({
	tone = "normal",
	size = "medium",
	className,
	children,
	...props
}: ComponentProps<"span"> & { tone?: StatusTone; size?: "medium" | "small" }) {
	const typography = size === "small" ? "text-data-small" : "text-data";

	return (
		<span
			data-slot="status-text"
			data-tone={tone}
			className={classNames(
				typography,
				tone === "quiet" && "text-ink-muted",
				tone === "alert" && "text-signal",
				className,
			)}
			{...props}
		>
			{tone === "pending" ? (
				// The negative margin keeps the line the block stands on at its height.
				<VoltLabel size="data" className={classNames("-my-px", typography)}>
					{children}
				</VoltLabel>
			) : (
				children
			)}
		</span>
	);
}

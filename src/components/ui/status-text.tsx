import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import type { StatusTone } from "./types";
import { VoltLabel } from "./volt-label";

/**
 * A status written out in data type. Take the words and tone from `STATUS_DISPLAY`
 * in `./constants`.
 */
export function StatusText({
	tone = "normal",
	className,
	children,
	...props
}: ComponentProps<"span"> & { tone?: StatusTone }) {
	return (
		<span
			data-slot="status-text"
			data-tone={tone}
			className={classNames(
				"text-data",
				tone === "quiet" && "text-ink-muted",
				tone === "alert" && "text-signal",
				className,
			)}
			{...props}
		>
			{tone === "pending" ? <VoltLabel size="data">{children}</VoltLabel> : children}
		</span>
	);
}

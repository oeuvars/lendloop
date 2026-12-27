import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { VoltLabel } from "./volt-label";

/**
 * A count on volt. Screen readers hear `label`, for example "3 pending requests". `large` stands beside
 * words in display type. Zero renders nothing.
 */
export function CountBadge({
	count,
	label,
	size = "medium",
	className,
	...props
}: Omit<ComponentProps<"span">, "children"> & {
	count: number;
	label: string;
	size?: "medium" | "large";
}) {
	if (count <= 0) return null;

	return (
		<VoltLabel
			size="data"
			data-slot="count-badge"
			className={classNames(
				"ml-0 text-center tabular-nums motion-safe:animate-[ui-badge-in_180ms_var(--ease-ui)_both] motion-reduce:animate-[ui-fade-in_150ms_ease-out_both]",
				size === "large" ? "min-w-8 px-2 text-heading" : "min-w-4.5 px-1.25 py-0",
				className,
			)}
			{...props}
		>
			<span aria-hidden="true">{count}</span>
			<span className="sr-only">{label}</span>
		</VoltLabel>
	);
}

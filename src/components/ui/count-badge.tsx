import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { VoltLabel } from "./volt-label";

/** A count on volt. Screen readers hear `label`, for example "3 pending requests". Zero renders nothing. */
export function CountBadge({
	count,
	label,
	className,
	...props
}: Omit<ComponentProps<"span">, "children"> & {
	count: number;
	label: string;
}) {
	if (count <= 0) return null;

	return (
		<VoltLabel
			size="data"
			data-slot="count-badge"
			className={classNames("mx-0 min-w-5 text-center tabular-nums", className)}
			{...props}
		>
			<span aria-hidden="true">{count}</span>
			<span className="sr-only">{label}</span>
		</VoltLabel>
	);
}

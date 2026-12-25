import type { ComponentProps } from "react";
import { classNames } from "../class-names";

/**
 * `DetailColumn`s side by side in a wide pane, two to a row, and under each other in a narrow one. In a
 * narrow pane the first gets a rule too when a `ButtonRow` or a paragraph stands right before them.
 */
export function DetailColumns({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			data-slot="detail-columns"
			className={classNames(
				"relative mt-8 grid grid-cols-1 gap-y-8 pane-wide:grid-cols-2 [[data-slot=detail-header]+&]:mt-0",
				"pane-narrow:[&:is(p+*,[data-slot=button-row]+*)>:first-child]:border-t pane-narrow:[&:is(p+*,[data-slot=button-row]+*)>:first-child]:pt-6",
				className,
			)}
			{...props}
		/>
	);
}

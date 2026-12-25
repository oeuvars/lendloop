import type { ComponentProps } from "react";
import { classNames } from "../class-names";

/** The buttons that act on what stands above them. */
export function ButtonRow({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			data-slot="button-row"
			className={classNames("relative mt-4 flex flex-wrap items-center gap-2", className)}
			{...props}
		/>
	);
}

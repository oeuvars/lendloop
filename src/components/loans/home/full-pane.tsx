import type { ComponentProps } from "react";
import { classNames } from "@/components/ui/class-names";

/** Takes the whole pane, past its padding, and grows to its foot, so that a fill and a rule reach the edges. */
export function FullPane({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			data-slot="full-pane"
			className={classNames("-mx-6 -mt-3 -mb-8 flex grow flex-col pane-wide:-m-10", className)}
			{...props}
		/>
	);
}

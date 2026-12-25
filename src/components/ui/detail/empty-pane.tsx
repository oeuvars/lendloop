import type { ComponentProps } from "react";
import { classNames } from "../class-names";
import { EmptyLoop } from "../logo";

/**
 * A pane with nothing to open: what `children` says, with the empty loop standing on the foot of the
 * pane behind it.
 */
export function EmptyPane({
	loop = "medium",
	className,
	children,
	...props
}: ComponentProps<"div"> & {
	/** How high the loop stands in a wide pane. */
	loop?: "medium" | "large";
}) {
	return (
		<div data-slot="empty-pane" className={classNames("flex grow flex-col", className)} {...props}>
			{/* Never higher than what the words leave free. */}
			<EmptyLoop
				className={classNames(
					"pointer-events-none absolute right-6 bottom-0 h-60 max-h-[calc(100%-18rem)] pane-wide:right-10",
					loop === "large" ? "pane-wide:h-150" : "pane-wide:h-99",
				)}
			/>
			<div className="relative">{children}</div>
		</div>
	);
}

import type { ComponentProps } from "react";
import { classNames } from "../class-names";

/**
 * The button that sends what a pane holds, then the words about it. A wide pane sets them in a row. A
 * narrow one holds them at the foot of the screen, the words at the left and the button at the right.
 *
 * Make it the last direct child of the pane, so that it can stick and reach the foot when the content is
 * short. Whatever stands before it keeps its own distance.
 */
export function ActionBar({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			data-slot="action-bar"
			className={classNames(
				"relative flex items-center gap-6 *:min-w-0 pane-wide:mt-6",
				"pane-narrow:sticky pane-narrow:bottom-0 pane-narrow:z-10 pane-narrow:mt-auto pane-narrow:-mx-6",
				"pane-narrow:flex-row-reverse pane-narrow:justify-between",
				"pane-narrow:border-t pane-narrow:border-ink pane-narrow:bg-surface-raised",
				"pane-narrow:px-6 pane-narrow:pt-3 pane-narrow:pb-[max(1.5rem,env(safe-area-inset-bottom))]",
				// Takes back the pane's own bottom padding.
				"pane-narrow:last:-mb-8",
				className,
			)}
			{...props}
		/>
	);
}

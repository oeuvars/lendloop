import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { LOGO } from "./constants";

/**
 * The carabiner beside the name. On a light theme the loop is black and holds volt. On a dark theme the
 * loop is volt. The name takes the color of the text around it. `mark` is the carabiner alone, for a
 * place too narrow for the name. Set its size with a height.
 */
export function Logo({
	variant = "lockup",
	className,
	...props
}: ComponentProps<"svg"> & { variant?: "lockup" | "mark" }) {
	const isLockup = variant === "lockup";

	return (
		<svg
			data-slot="logo"
			viewBox={isLockup ? LOGO.LOCKUP_VIEW_BOX : LOGO.MARK_VIEW_BOX}
			fill="currentColor"
			role="img"
			aria-label={LOGO.NAME}
			focusable="false"
			// Without `overflow-visible` a browser trims the last letter when the width is not a whole pixel.
			className={classNames("h-8 w-auto shrink-0 overflow-visible", className)}
			{...props}
		>
			{/* Forced colors replace the theme's ground, so the loop turns to the text color there. */}
			<path d={LOGO.HELD} className="fill-logo-held forced-colors:fill-none" />
			<path d={LOGO.LOOP} className="fill-logo-loop forced-colors:fill-current" />
			{isLockup && <path d={LOGO.WORDMARK} />}
		</svg>
	);
}

/** The loop with nothing in it, in the color of the text around it, for a page that has nothing to show. */
export function EmptyLoop({ className, ...props }: ComponentProps<"svg">) {
	return (
		<svg
			data-slot="empty-loop"
			viewBox={LOGO.MARK_VIEW_BOX}
			fill="currentColor"
			aria-hidden="true"
			focusable="false"
			className={classNames("w-auto shrink-0 overflow-visible", className)}
			{...props}
		>
			<path d={LOGO.LOOP} />
		</svg>
	);
}

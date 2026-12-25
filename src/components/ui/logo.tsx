import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { LOGO } from "./constants";

/**
 * The loop takes the color of the text around it. The gate is volt in both themes, and with forced colors,
 * which have no volt, it takes the color of the loop.
 */
function Carabiner() {
	return (
		<g fill="none" strokeWidth={LOGO.LINE_WIDTH}>
			<path d={LOGO.LOOP} stroke="currentColor" />
			<path d={LOGO.GATE} strokeLinecap="round" className="stroke-volt forced-colors:stroke-current" />
		</g>
	);
}

/**
 * The carabiner beside the name, which takes the color of the text around it too. `mark` is the carabiner
 * alone, for a place too narrow for the name. Set its size with a height.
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
			<Carabiner />
			{isLockup && <path d={LOGO.WORDMARK} />}
		</svg>
	);
}

/** The carabiner as a picture beside a page or a list that has nothing to show. */
export function EmptyLoop({ className, ...props }: ComponentProps<"svg">) {
	return (
		<svg
			data-slot="empty-loop"
			viewBox={LOGO.MARK_VIEW_BOX}
			aria-hidden="true"
			focusable="false"
			className={classNames("w-auto shrink-0 overflow-visible", className)}
			{...props}
		>
			<Carabiner />
		</svg>
	);
}

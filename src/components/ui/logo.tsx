import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { LOGO } from "./constants";

/**
 * The open hand beside the name, in the color of the text around it. `mark` is the hand alone, for a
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
			className={classNames("h-8 w-auto shrink-0", className)}
			{...props}
		>
			<path d={LOGO.HAND} />
			<path d={LOGO.NUT} />
			{isLockup && <path d={LOGO.WORDMARK} />}
		</svg>
	);
}

/** The hand with nothing in it, for a page that has nothing to show. */
export function EmptyHand({ className, ...props }: ComponentProps<"svg">) {
	return (
		<svg
			data-slot="empty-hand"
			viewBox={LOGO.MARK_VIEW_BOX}
			fill="currentColor"
			aria-hidden="true"
			focusable="false"
			className={classNames("w-auto shrink-0", className)}
			{...props}
		>
			<path d={LOGO.HAND} />
		</svg>
	);
}

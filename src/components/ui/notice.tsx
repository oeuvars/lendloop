import type { ComponentProps, ReactNode } from "react";
import { classNames } from "./class-names";

/**
 * Why something is not possible here, and where to go instead. The `alert` tone is for a failure and
 * interrupts a screen reader. A `normal` one is read in place with the page around it, so pass
 * `role="status"` only to one that stays mounted while its words change. `title` may hold a heading.
 */
export function Notice({
	tone = "normal",
	title,
	action,
	className,
	children,
	...props
}: Omit<ComponentProps<"div">, "title"> & {
	tone?: "normal" | "alert";
	title: ReactNode;
	/** One button, or several that wrap. */
	action?: ReactNode;
}) {
	const isAlert = tone === "alert";

	return (
		<div
			data-slot="notice"
			data-tone={tone}
			role={isAlert ? "alert" : undefined}
			className={classNames(
				"border-l py-0.5 pl-4 wrap-break-word",
				isAlert ? "border-signal" : "border-ink",
				className,
			)}
			{...props}
		>
			<div data-slot="notice-title" className={classNames("text-heading text-balance", isAlert && "text-signal")}>
				{title}
			</div>
			{children && (
				<div data-slot="notice-description" className="mt-1 text-small text-pretty text-ink-muted">
					{children}
				</div>
			)}
			{action && (
				<div data-slot="notice-action" className="mt-3 flex flex-wrap gap-2 empty:hidden">
					{action}
				</div>
			)}
		</div>
	);
}

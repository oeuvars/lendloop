import type { ComponentProps, ReactNode } from "react";
import { classNames } from "./class-names";

/** An inline message. The `alert` tone interrupts a screen reader and `normal` waits its turn. */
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
	action?: ReactNode;
}) {
	const isAlert = tone === "alert";

	return (
		<div
			data-slot="notice"
			data-tone={tone}
			role={isAlert ? "alert" : "status"}
			className={classNames("border-l pl-4", isAlert ? "border-signal" : "border-ink", className)}
			{...props}
		>
			<p data-slot="notice-title" className={classNames("text-body font-medium", isAlert && "text-signal")}>
				{title}
			</p>
			<p data-slot="notice-description" className="text-small text-ink-muted">
				{children}
			</p>
			{action && (
				<div data-slot="notice-action" className="mt-3">
					{action}
				</div>
			)}
		</div>
	);
}

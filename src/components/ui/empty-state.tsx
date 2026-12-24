import type { ComponentProps, ReactNode } from "react";
import { classNames } from "./class-names";
import { RegistrationFrame } from "./registration-marks";

/** What is empty, one sentence about it, and the next thing to do. */
export function EmptyState({
	title,
	action,
	className,
	children,
	...props
}: Omit<ComponentProps<"div">, "title"> & {
	title: ReactNode;
	action: ReactNode;
}) {
	return (
		<RegistrationFrame
			data-slot="empty-state"
			className={classNames("flex flex-col items-start p-8", className)}
			{...props}
		>
			<h2 data-slot="empty-state-title" className="text-heading">
				{title}
			</h2>
			<p data-slot="empty-state-description" className="mt-2 max-w-[40ch] text-small text-ink-muted">
				{children}
			</p>
			<div data-slot="empty-state-action" className="mt-5">
				{action}
			</div>
		</RegistrationFrame>
	);
}

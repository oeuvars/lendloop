import type { ComponentProps, ReactNode } from "react";
import { classNames } from "./class-names";
import { EmptyLoop } from "./logo";
import { RegistrationFrame } from "./registration-marks";

/**
 * What is empty, one sentence about it, and the next thing to do, beside the loop of the logo with
 * nothing in it.
 */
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
			className={classNames("flex items-end gap-x-6 p-8", className)}
			{...props}
		>
			<div className="min-w-0 grow">
				<h2 data-slot="empty-state-title" className="text-heading">
					{title}
				</h2>
				<p data-slot="empty-state-description" className="mt-2 max-w-[40ch] text-small text-ink-muted">
					{children}
				</p>
				{/* On a phone the loop is beside the action, or below it when the action needs the width. */}
				<div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-6">
					<div data-slot="empty-state-action">{action}</div>
					<EmptyLoop className="ml-auto h-16 sm:hidden" />
				</div>
			</div>
			<EmptyLoop className="hidden h-32 sm:block" />
		</RegistrationFrame>
	);
}

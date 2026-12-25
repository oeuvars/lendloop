import type { ComponentProps, ReactNode } from "react";
import { classNames } from "./class-names";
import { EmptyHand } from "./logo";
import { RegistrationFrame } from "./registration-marks";

/**
 * What is empty, one sentence about it, and the next thing to do. The hand of the logo stands on the
 * bottom edge with nothing in it.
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
			className={classNames("flex items-end gap-x-6 px-8 pt-8 pb-0", className)}
			{...props}
		>
			<div className="min-w-0 grow">
				<h2 data-slot="empty-state-title" className="text-heading">
					{title}
				</h2>
				<p data-slot="empty-state-description" className="mt-2 max-w-[40ch] text-small text-ink-muted">
					{children}
				</p>
				{/* On a phone the hand is beside the action, or below it when the action needs the width. */}
				<div className="mt-5 flex flex-wrap items-end gap-x-4">
					<div data-slot="empty-state-action" className="pb-8">
						{action}
					</div>
					<EmptyHand className="ml-auto h-20 sm:hidden" />
				</div>
			</div>
			<EmptyHand className="hidden h-36 sm:block" />
		</RegistrationFrame>
	);
}

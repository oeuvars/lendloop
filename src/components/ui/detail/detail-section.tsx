import { useId, type ComponentProps, type ReactNode } from "react";
import { classNames } from "../class-names";
import { Subheading } from "../heading";

/** A part of the opened thing under a title, often a question or a finding written as a sentence. */
export function DetailSection({
	title,
	note,
	action,
	className,
	children,
	...props
}: Omit<ComponentProps<"section">, "title"> & {
	title: ReactNode;
	/** A line under the title. */
	note?: ReactNode;
	/** Controls at the right of the title, for example the buttons that step through weeks. */
	action?: ReactNode;
}) {
	const titleId = useId();

	return (
		<section
			data-slot="detail-section"
			aria-labelledby={titleId}
			// Positioned, so that it paints above a picture beside a form, which reaches down past the header.
			className={classNames("relative mt-8 pane-wide:mt-12 [[data-slot=detail-header]+&]:mt-0", className)}
			{...props}
		>
			<div className="flex items-end justify-between gap-6">
				<div className="min-w-0">
					<Subheading id={titleId} className="wrap-break-word text-balance text-title">
						{title}
					</Subheading>
					{note && <p className="mt-0.5 text-small text-ink-muted pane-wide:mt-1">{note}</p>}
				</div>
				{action && <div className="shrink-0">{action}</div>}
			</div>
			{children && <div className="mt-4 pane-wide:mt-6">{children}</div>}
		</section>
	);
}

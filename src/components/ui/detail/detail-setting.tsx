import type { ComponentProps, ReactNode } from "react";
import { classNames } from "../class-names";
import { Subheading } from "../heading";

/** One setting of the opened thing, between two rules. `children` is its control, which needs its own name. */
export function DetailSetting({
	title,
	note,
	className,
	children,
	...props
}: Omit<ComponentProps<"div">, "title"> & {
	title: ReactNode;
	/** What the setting changes. */
	note?: ReactNode;
}) {
	return (
		<div
			data-slot="detail-setting"
			className={classNames(
				"relative mt-8 flex items-center justify-between gap-6 border-y py-4 pane-wide:mt-12 [[data-slot=detail-header]+&]:mt-0",
				className,
			)}
			{...props}
		>
			<div className="min-w-0">
				<Subheading className="wrap-break-word text-title">{title}</Subheading>
				{note && <p className="mt-1 text-small text-ink-muted">{note}</p>}
			</div>
			<div className="shrink-0">{children}</div>
		</div>
	);
}

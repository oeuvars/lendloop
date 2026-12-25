import { useId, type ComponentProps, type ReactNode } from "react";
import { classNames } from "../class-names";
import { Subheading } from "../heading";

/** One column of `DetailColumns`. With a title it is a section of that name. */
export function DetailColumn({
	title,
	className,
	children,
	...props
}: Omit<ComponentProps<"div">, "title"> & { title?: ReactNode }) {
	const titleId = useId();
	const Element = title ? "section" : "div";

	return (
		<Element
			data-slot="detail-column"
			aria-labelledby={title ? titleId : undefined}
			className={classNames(
				"min-w-0 pane-wide:odd:pr-8 pane-wide:even:border-l pane-wide:even:pl-8 pane-narrow:not-first:border-t pane-narrow:not-first:pt-6",
				// A plain paragraph stands where facts would. `:where` lets a margin on the paragraph win.
				"[:where(&>[data-slot=subheading]+p)]:mt-3.5",
				className,
			)}
			{...props}
		>
			{title && (
				<Subheading id={titleId} className="wrap-break-word text-title">
					{title}
				</Subheading>
			)}
			{children}
		</Element>
	);
}

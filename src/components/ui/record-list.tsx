import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { classNames } from "./class-names";

/**
 * Rows of loans, tools, or listings. From `md` every row shares the list's three columns:
 * summary, status, and actions.
 */
export function RecordList({ className, ...props }: ComponentProps<"ul">) {
	return (
		<ul
			data-slot="record-list"
			className={classNames("md:grid md:grid-cols-[minmax(0,1fr)_auto_auto]", className)}
			{...props}
		/>
	);
}

/**
 * One row of a `RecordList`, with the metrics of `SkeletonRows`. With `href` the title link
 * covers the whole row, and the actions and footer stay clickable above it.
 */
export function RecordRow({
	title,
	href,
	details,
	status,
	actions,
	footer,
	className,
	...props
}: Omit<ComponentProps<"li">, "title" | "children"> & {
	title: ReactNode;
	href?: string;
	/** Short facts such as dates and category. Pass each as its own element. */
	details?: ReactNode;
	/** Usually a `StatusText`. */
	status?: ReactNode;
	actions?: ReactNode;
	/** Full width under the row, for the activity lines of a loan. */
	footer?: ReactNode;
}) {
	return (
		<li
			data-slot="record-row"
			className={classNames(
				"relative grid grid-cols-[minmax(0,1fr)_auto] items-start border-b py-4 md:col-span-full md:grid-cols-subgrid",
				className,
			)}
			{...props}
		>
			<div data-slot="record-summary" className="col-start-1 min-w-0">
				<div data-slot="record-title" className="text-body wrap-anywhere">
					{href ? (
						<Link href={href} className="underline-offset-4 after:absolute after:inset-0 hover:underline">
							{title}
						</Link>
					) : (
						title
					)}
				</div>
				{details && (
					<div data-slot="record-details" className="mt-1 flex flex-wrap gap-x-4 text-data text-ink-muted">
						{details}
					</div>
				)}
			</div>
			{status && (
				<div data-slot="record-status" className="col-start-2 flex h-6 items-center pl-4 md:pl-8">
					{status}
				</div>
			)}
			{actions && (
				<div
					data-slot="record-actions"
					className="relative z-10 col-span-full mt-3 flex flex-wrap items-center gap-2 md:col-start-3 md:mt-0 md:justify-end md:pl-8"
				>
					{actions}
				</div>
			)}
			{footer && (
				<div data-slot="record-footer" className="relative z-10 col-span-full mt-3">
					{footer}
				</div>
			)}
		</li>
	);
}

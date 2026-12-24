import type { ComponentProps } from "react";
import { classNames } from "./class-names";
import { SKELETON } from "./constants";

/** A flat block that stands where content will be. Size it with `className`. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			data-slot="skeleton"
			aria-hidden="true"
			className={classNames("bg-ink/10 motion-safe:animate-pulse", className)}
			{...props}
		/>
	);
}

/**
 * Placeholder rows with the metrics of a list row: `py-4`, a bottom rule, a `text-body`
 * title, a `text-data` line 4px under it, and a short value at the right. Screen readers
 * hear `label`, for example "Loading tools".
 */
export function SkeletonRows({
	label,
	count = SKELETON.ROW_COUNT,
	className,
	...props
}: Omit<ComponentProps<"div">, "children"> & {
	label: string;
	count?: number;
}) {
	return (
		<div data-slot="skeleton-rows" role="status" className={className} {...props}>
			<span className="sr-only">{label}</span>
			{Array.from(Array(count).keys(), (row) => (
				<div key={row} aria-hidden="true" className="flex items-start justify-between gap-4 border-b py-4">
					<div className="grow">
						<div className="flex h-6 items-center">
							<Skeleton className="h-4 w-1/2 max-w-56" />
						</div>
						<div className="mt-1 flex h-4.5 items-center">
							<Skeleton className="h-2.5 w-2/3 max-w-72" />
						</div>
					</div>
					<div className="flex h-6 items-center">
						<Skeleton className="h-2.5 w-16" />
					</div>
				</div>
			))}
		</div>
	);
}

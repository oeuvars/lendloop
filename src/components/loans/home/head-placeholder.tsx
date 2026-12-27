import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Stands where `HomeHead` will be, with its measures: the date, or a bar for it while it is unknown, and the
 * lines of the headline, one from 48rem of width and two under it.
 */
export function HeadPlaceholder({
	date,
	children,
}: {
	date?: string;
	/** What stands directly under the headline. */
	children?: ReactNode;
}) {
	return (
		<div data-slot="head-placeholder" className="@container">
			{date ? (
				<p className="text-data leading-6 text-ink-muted">{date}</p>
			) : (
				<div aria-hidden="true" className="flex h-6 items-center">
					<Skeleton className="h-3 w-44" />
				</div>
			)}
			<div aria-hidden="true" className="mt-3.5 max-w-[10.5em] text-display-2 [--display-2:min(4rem,11.5cqi)]">
				<div className="flex h-[1lh] items-center">
					<Skeleton className="h-[0.7em] w-full" />
				</div>
				<div className="flex h-[1lh] items-center @min-[48rem]:hidden">
					<Skeleton className="h-[0.7em] w-3/4" />
				</div>
			</div>
			{children}
		</div>
	);
}

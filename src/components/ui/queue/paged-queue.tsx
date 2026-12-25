"use client";

import type { PaginationStatus } from "convex/react";
import { useEffect, useRef, type ComponentProps } from "react";
import { Button } from "../button";

/**
 * The rows of a list that loads a page at a time, with the button for more under them. The rows are
 * `QueueItem`s. When more of them arrive, the first new one takes the focus, unless the person has moved
 * on to something else.
 */
export function PagedQueue({
	status,
	onLoadMore,
	children,
	...props
}: Omit<ComponentProps<"div">, "ref"> & {
	/** As `usePaginatedQuery` gives it. */
	status: PaginationStatus;
	onLoadMore: () => void;
}) {
	const rootRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);
	/**
	 * The link of the last row shown when more were asked for. The element and not its place, because rows
	 * above it can come and go while the next ones load.
	 */
	const resumeAfterRef = useRef<HTMLAnchorElement>(null);
	const rowLinks = () =>
		Array.from(
			rootRef.current?.querySelectorAll<HTMLAnchorElement>('[data-slot="queue-item"] a') ?? [],
		);

	// After every commit, because rows that are already at hand arrive without a change of `status`.
	useEffect(() => {
		const resumeAfter = resumeAfterRef.current;
		if (!resumeAfter || status === "LoadingMore") return;
		resumeAfterRef.current = null;

		const focused = document.activeElement;
		if (focused !== buttonRef.current && focused !== document.body) return;

		const links = rowLinks();
		const position = links.indexOf(resumeAfter);
		// The last link stands in when the remembered row has left the list.
		const next = position === -1 ? links.at(-1) : links[position + 1];
		// With nothing new, a button that still stands keeps the focus.
		const target = next ?? (buttonRef.current ? undefined : links.at(-1));
		target?.focus({ preventScroll: true });
	});

	return (
		<div ref={rootRef} data-slot="paged-queue" {...props}>
			{children}
			{(status === "CanLoadMore" || status === "LoadingMore") && (
				<div className="px-6 pt-4 pb-6">
					<Button
						ref={buttonRef}
						type="button"
						variant="secondary"
						size="small"
						isPending={status === "LoadingMore"}
						onClick={() => {
							resumeAfterRef.current = rowLinks().at(-1) ?? null;
							onLoadMore();
						}}
					>
						Load more
					</Button>
				</div>
			)}
		</div>
	);
}

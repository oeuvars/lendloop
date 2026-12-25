"use client";

import type { PaginationStatus } from "convex/react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";

/** The control under the table of loans. */
export function LoadMore({ status, onLoadMore }: { status: PaginationStatus; onLoadMore: () => void }) {
	const [hasAsked, setHasAsked] = useState(false);
	// The button goes once the last page is in, and focus would fall to the page with it. The
	// callback is stable, so it runs only when the line first appears.
	const takeDroppedFocus = useCallback((line: HTMLParagraphElement | null) => {
		if (document.activeElement === document.body) line?.focus();
	}, []);

	if (status === "LoadingFirstPage") return null;

	if (status === "Exhausted") {
		if (!hasAsked) return null;

		return (
			<p ref={takeDroppedFocus} tabIndex={-1} className="mt-6 self-start text-small text-ink-muted">
				Everything is shown.
			</p>
		);
	}

	// The pane is a column, which would stretch the button to its width.
	return (
		<Button
			type="button"
			variant="secondary"
			size="small"
			className="mt-6 self-start"
			isPending={status === "LoadingMore"}
			onClick={() => {
				setHasAsked(true);
				onLoadMore();
			}}
		>
			Load more
		</Button>
	);
}

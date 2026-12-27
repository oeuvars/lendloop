"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { classNames } from "../class-names";
import { StatusText } from "../status-text";
import type { StatusTone } from "../types";

/**
 * One row of a list, all of it a link to what it names. It renders its own `li`, so put it in a
 * `QueueGroup` or a `Queue`.
 */
export function QueueItem({
	href,
	isOpened = false,
	disc,
	title,
	line,
	status,
	tone = "normal",
	className,
}: {
	href: string;
	/** Whether what the row names is the thing shown beside the list. */
	isOpened?: boolean;
	/** The circle that opens the row, such as a `ToolDisc`. */
	disc: ReactNode;
	title: string;
	/** A second line under the title. */
	line?: ReactNode;
	/** A date or a status at the right, always in words. */
	status?: ReactNode;
	/** Colors `status`. */
	tone?: StatusTone;
	className?: string;
}) {
	const rowRef = useRef<HTMLLIElement>(null);

	// The opened thing can change from outside the list, by an address or by the thing before it closing.
	// Only the list pane follows it, because `scrollIntoView` would move the window too.
	useLayoutEffect(() => {
		const row = rowRef.current;
		const pane = row?.closest('[data-slot="list-pane"]');
		if (!isOpened || !row || !pane) return;

		const { top, bottom } = row.getBoundingClientRect();
		const shown = pane.getBoundingClientRect();
		// Both are zero for a row in view, and in a hidden list, whose rectangles are empty.
		const cutAbove = Math.min(top - shown.top, 0);
		const cutBelow = Math.max(bottom - shown.bottom, 0);
		pane.scrollTop += cutAbove || cutBelow;
	}, [isOpened]);

	return (
		<li ref={rowRef} data-slot="queue-item">
			<Link
				href={href}
				// The panes place themselves.
				scroll={false}
				aria-current={isOpened ? "true" : undefined}
				className={classNames(
					// The narrowest phones give the words 12px more, taken from the gaps and the right edge.
					"flex h-17 items-center gap-3 px-6 text-body text-ink -outline-offset-2 max-[22.5rem]:gap-2 max-[22.5rem]:pr-5",
					isOpened
						? // A line at the left edge marks the row, and it stays where a forced palette drops the fill. The
							// narrower padding keeps the words where they are in the other rows.
							"border-l-4 border-volt bg-surface-raised pl-5"
						: "hover:bg-(--lift,var(--surface-raised))/55",
					className,
				)}
			>
				{disc}
				<span className="min-w-0 grow">
					<span className="block truncate">{title}</span>
					{line && <span className="block truncate text-data-small text-ink-muted">{line}</span>}
				</span>
				{status && (
					<StatusText tone={tone} size="small" className="shrink-0 whitespace-nowrap">
						{status}
					</StatusText>
				)}
			</Link>
		</li>
	);
}

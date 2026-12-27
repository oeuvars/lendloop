import type { ReactNode } from "react";
import { FullPane } from "./full-pane";

/**
 * The day and, beside it in a pane of 75rem or more, the side with its own fill. A narrower pane puts the
 * side under the day, over a rule.
 */
export function DayColumns({ side, children }: { side: ReactNode; children: ReactNode }) {
	return (
		<FullPane className="@min-[75rem]/pane:grid @min-[75rem]/pane:grid-cols-[minmax(0,84rem)_minmax(clamp(22rem,24.6cqi,24.25rem),1fr)]">
			<div className="min-w-0 px-6 pt-3 pb-8 @min-[40rem]/pane:p-10">{children}</div>
			<aside className="min-w-0 border-t px-6 py-8 @min-[40rem]/pane:px-10 @min-[75rem]/pane:border-t-0 @min-[75rem]/pane:border-l @min-[75rem]/pane:bg-linear-to-b @min-[75rem]/pane:from-surface @min-[75rem]/pane:to-[color-mix(in_srgb,var(--surface)_60%,var(--ground))] @min-[75rem]/pane:px-8 @min-[75rem]/pane:py-10">
				{side}
			</aside>
		</FullPane>
	);
}

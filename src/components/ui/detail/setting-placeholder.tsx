import { Skeleton } from "../skeleton";
import { DETAIL_SKELETON } from "./constants";
import { ToolEntries, ToolEntrySkeleton } from "./tool-entries";

/**
 * A name and an email address, one setting with its switch, and the listed tools under their title, for an
 * opened person.
 */
export function SettingPlaceholder() {
	return (
		<>
			<div className="h-16 pt-3 pane-wide:h-24 pane-wide:pt-4.5">
				<Skeleton className="h-11 w-70 max-w-full pane-wide:h-16.5 pane-wide:w-100" />
			</div>
			<div className="mt-3 flex h-6 items-center pane-wide:mt-4">
				<Skeleton className="h-3 w-38" />
			</div>
			<div className="mt-6 flex items-center justify-between gap-6 border-y py-4 pane-wide:mt-19">
				<div className="min-w-0">
					<div className="flex h-[30.8px] items-center">
						<Skeleton className="h-5 w-45 max-w-full" />
					</div>
					<div className="mt-1 flex h-5.25 items-center">
						<Skeleton className="h-3 w-82.5 max-w-full" />
					</div>
					{/* The note takes a second line in a narrow pane. */}
					<div className="flex h-5.25 items-center pane-wide:hidden">
						<Skeleton className="h-3 w-24" />
					</div>
				</div>
				<div className="flex shrink-0 items-center gap-3">
					<Skeleton className="h-6 w-12" />
					<Skeleton className="h-2.25 w-7" />
				</div>
			</div>
			<div className="mt-8 flex h-[30.8px] items-center pane-wide:mt-12">
				<Skeleton className="h-5 w-34" />
			</div>
			<ToolEntries className="mt-2">
				{Array.from(Array(DETAIL_SKELETON.ENTRY_COUNT).keys(), (entry) => (
					<ToolEntrySkeleton key={entry} />
				))}
			</ToolEntries>
		</>
	);
}

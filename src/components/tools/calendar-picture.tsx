import type { ComponentProps } from "react";
import { WeekRows } from "./week-rows";

/** A page of weeks to read and not to choose from. A screen reader hears `label` in its place. */
export function CalendarPicture({ label, ...weekRows }: ComponentProps<typeof WeekRows> & { label: string }) {
	return (
		<div role="img" aria-label={label} className="pane-narrow:-mx-6">
			<div aria-hidden="true">
				<WeekRows {...weekRows} />
			</div>
		</div>
	);
}

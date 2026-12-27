"use client";

import { createContext, type ComponentProps } from "react";
import { classNames } from "../class-names";

/** Whether what reads it stands inside a list of rows, where only a list item may stand. */
export const IsListedContext = createContext(false);

/**
 * A list of `QueueItem` rows. A `QueueGroup` brings its own, so use this for rows that stand without a
 * group. `label` names a list that no heading names.
 */
export function Queue({ label, className, children, ...props }: Omit<ComponentProps<"ul">, "aria-label"> & { label?: string }) {
	return (
		<IsListedContext value={true}>
			{/* A row arranges itself by the width of its list. */}
			<ul data-slot="queue" aria-label={label} {...props} className={classNames("@container/list", className)}>
				{children}
			</ul>
		</IsListedContext>
	);
}

"use client";

import { createContext, useContext, useEffect } from "react";

/** Lets a list tell its enclosing `SplitPane` that it has no rows to show. */
export const EmptyListContext = createContext<((isEmpty: boolean) => void) | null>(null);

/**
 * Reports whether the section's list is empty, so `SplitPane` hides the empty list pane and gives
 * the whole width to the empty state until the first row arrives.
 */
export function useReportEmptyList(isEmpty: boolean) {
	const report = useContext(EmptyListContext);

	useEffect(() => {
		report?.(isEmpty);
		return () => report?.(false);
	}, [report, isEmpty]);
}

"use client";

import { useMemo } from "react";
import { loanDates } from "@/lib/dates";
import { useNow } from "./use-now";

/**
 * The writer of dates for the current minute. The same object until the minute changes. Use it behind
 * the account gate only, because the time is unknown while a page prerenders.
 */
export function useDates() {
	const now = useNow();

	return useMemo(() => loanDates.at(now), [now]);
}

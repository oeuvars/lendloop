"use client";

import { useSyncExternalStore } from "react";
import { clock } from "@/lib/clock";

/*
 * Neither hook gives a server snapshot, because the time is unknown while a page prerenders.
 * Use them behind the account gate, which renders nothing of a page on the server.
 */

/** The current time in epoch milliseconds, moving once a minute. */
export function useNow() {
	return useSyncExternalStore(clock.subscribe, clock.snapshot);
}

/** The community's `YYYY-MM-DD` date. Re-renders only when the date changes. */
export function useToday() {
	return useSyncExternalStore(clock.subscribe, () => clock.today({ at: clock.snapshot() }));
}

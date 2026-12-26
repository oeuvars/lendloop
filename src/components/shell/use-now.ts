"use client";

import { useSyncExternalStore } from "react";
import { clock } from "@/lib/clock";

/**
 * The current time in epoch milliseconds, moving once a minute. It gives no server snapshot, because
 * the time is unknown while a page prerenders. Use it behind the account gate, which renders nothing
 * of a page on the server.
 */
export function useNow() {
	return useSyncExternalStore(clock.subscribe, clock.snapshot);
}

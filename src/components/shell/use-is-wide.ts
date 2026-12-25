"use client";

import { useSyncExternalStore } from "react";
import { DESK_LAYOUT } from "./constants";

function subscribe(listener: () => void) {
	const query = window.matchMedia(DESK_LAYOUT.WIDE_QUERY);
	query.addEventListener("change", listener);

	return () => query.removeEventListener("change", listener);
}

/** Whether the window shows the panes side by side. False on the server. */
export function useIsWide() {
	return useSyncExternalStore(
		subscribe,
		() => window.matchMedia(DESK_LAYOUT.WIDE_QUERY).matches,
		() => false,
	);
}

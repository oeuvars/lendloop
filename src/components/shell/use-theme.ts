"use client";

import { useSyncExternalStore } from "react";
import { themePreference } from "@/lib/theme";

/** The chosen theme. Follows changes made in this tab and in others. */
export function useTheme() {
	return useSyncExternalStore(themePreference.subscribe, themePreference.current, themePreference.fallback);
}

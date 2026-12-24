import { useSyncExternalStore } from "react";
import { MOTION_PREFERENCE } from "./constants";

/** Whether the visitor asked their system for less motion. */
export function useReducedMotion(): boolean {
	return useSyncExternalStore(
		(onChange) => {
			const preference = window.matchMedia(MOTION_PREFERENCE.QUERY);
			preference.addEventListener("change", onChange);
			return () => preference.removeEventListener("change", onChange);
		},
		() => window.matchMedia(MOTION_PREFERENCE.QUERY).matches,
		() => false,
	);
}

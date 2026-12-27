"use client";

import { useSyncExternalStore } from "react";
import { homeShapeMemory } from "./shape-memory";

/** The shape Home last had in this browser. Null in a prerender, which cannot know it. */
export function useHomeShape() {
	return useSyncExternalStore(homeShapeMemory.subscribe, homeShapeMemory.current, () => null);
}

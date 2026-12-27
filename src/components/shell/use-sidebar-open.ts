"use client";

import { useSyncExternalStore } from "react";
import { SIDEBAR_PREFERENCE } from "./constants";


/** Stored expanded/collapsed state of the desktop sidebar, shared between components and tabs. */
class SidebarPreference {
	private readonly listeners = new Set<() => void>();
	/** Holds the choice for this page when `localStorage` is unavailable. */
	private unsaved: boolean | null = null;

	subscribe = (listener: () => void) => {
		this.listeners.add(listener);
		window.addEventListener("storage", this.handleStorage);

		return () => {
			this.listeners.delete(listener);
			window.removeEventListener("storage", this.handleStorage);
		};
	};

	private handleStorage = (event: StorageEvent) => {
		if (event.key === null || event.key === SIDEBAR_PREFERENCE.STORAGE_KEY) {
			for (const listener of this.listeners) listener();
		}
	};

	current = (): boolean => {
		if (this.unsaved !== null) return this.unsaved;

		try {
			const stored = window.localStorage.getItem(SIDEBAR_PREFERENCE.STORAGE_KEY);
			return stored !== "false";
		} catch {
			return true;
		}
	};

	/** Expanded on the server so hydration matches the default desktop state. */
	fallback = (): boolean => true;

	set(isOpen: boolean) {
		try {
			window.localStorage.setItem(SIDEBAR_PREFERENCE.STORAGE_KEY, String(isOpen));
			this.unsaved = null;
		} catch {
			this.unsaved = isOpen;
		}

		for (const listener of this.listeners) listener();
	}
}

const sidebarPreference = new SidebarPreference();

/** Whether the desktop sidebar is expanded. Updates immediately across the frame and other tabs. */
export function useSidebarOpen() {
	const isOpen = useSyncExternalStore(
		sidebarPreference.subscribe,
		sidebarPreference.current,
		sidebarPreference.fallback,
	);

	return [isOpen, (next: boolean) => sidebarPreference.set(next)] as const;
}

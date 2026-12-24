import type { ThemeName } from "@/components/ui/types";
import { THEME_PREFERENCE } from "./constants";

/** The stored theme choice, shared between tabs. */
export class ThemePreference {
	private readonly listeners = new Set<() => void>();
	private readonly storage: () => Pick<Storage, "getItem" | "setItem">;
	private readonly events: () => EventTarget;
	/** A choice that could not be stored. It holds for this page only. */
	private unsaved: ThemeName | null = null;

	// Both are read on use, because the server has no `window`.
	constructor({
		storage = () => window.localStorage,
		events = () => window,
	}: {
		storage?: () => Pick<Storage, "getItem" | "setItem">;
		events?: () => EventTarget;
	} = {}) {
		this.storage = storage;
		this.events = events;
	}

	subscribe = (listener: () => void) => {
		const events = this.events();
		this.listeners.add(listener);
		events.addEventListener("storage", listener);

		return () => {
			this.listeners.delete(listener);
			events.removeEventListener("storage", listener);
		};
	};

	current = (): ThemeName => {
		if (this.unsaved) return this.unsaved;

		try {
			const stored = this.storage().getItem(THEME_PREFERENCE.STORAGE_KEY);

			return THEME_PREFERENCE.CHOICES.find((choice) => choice === stored) ?? THEME_PREFERENCE.DEFAULT;
		} catch {
			return THEME_PREFERENCE.DEFAULT;
		}
	};

	/** What the server renders. */
	fallback = (): ThemeName => THEME_PREFERENCE.DEFAULT;

	choose(choice: ThemeName) {
		try {
			this.storage().setItem(THEME_PREFERENCE.STORAGE_KEY, choice);
			this.unsaved = null;
		} catch {
			this.unsaved = choice;
		}

		// The `storage` event reaches only other tabs.
		for (const listener of this.listeners) listener();
	}
}

export const themePreference = new ThemePreference();

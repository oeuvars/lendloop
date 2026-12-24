import { describe, expect, it, vi } from "vitest";
import { THEME_PREFERENCE } from "./constants";
import { ThemePreference } from "./index";

function makePreference(entries = new Map<string, string>()) {
	const events = new EventTarget();
	const preference = new ThemePreference({
		storage: () => ({
			getItem: (key) => entries.get(key) ?? null,
			setItem: (key, value) => void entries.set(key, value),
		}),
		events: () => events,
	});

	return { preference, entries, events };
}

function refuseStorage(): never {
	throw new Error("Storage is blocked.");
}

describe("ThemePreference", () => {
	it("follows the device until something readable is stored", () => {
		const { preference, entries } = makePreference();
		expect(preference.current()).toBe("system");

		entries.set(THEME_PREFERENCE.STORAGE_KEY, "sepia");
		expect(preference.current()).toBe("system");

		preference.choose("dark");
		expect(preference.current()).toBe("dark");
		expect(entries.get(THEME_PREFERENCE.STORAGE_KEY)).toBe("dark");
	});

	it("tells listeners about its own choices and those of other tabs", () => {
		const { preference, events } = makePreference();
		const listener = vi.fn();
		const unsubscribe = preference.subscribe(listener);

		preference.choose("light");
		events.dispatchEvent(new Event("storage"));
		expect(listener).toHaveBeenCalledTimes(2);

		unsubscribe();
		preference.choose("dark");
		events.dispatchEvent(new Event("storage"));
		expect(listener).toHaveBeenCalledTimes(2);
	});

	it("keeps a choice for the page when storage throws", () => {
		const preference = new ThemePreference({ storage: refuseStorage, events: () => new EventTarget() });
		expect(preference.current()).toBe("system");

		preference.choose("dark");
		expect(preference.current()).toBe("dark");
	});
});

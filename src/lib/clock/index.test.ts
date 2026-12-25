import { afterEach, describe, expect, it, vi } from "vitest";
import { Clock } from "./index";

describe("Clock", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("changes the date at midnight in Asia/Kolkata", () => {
		const clock = new Clock();

		expect(clock.today({ at: Date.parse("2026-03-14T18:29:59.999Z") })).toBe("2026-03-14");
		expect(clock.today({ at: Date.parse("2026-03-14T18:30:00.000Z") })).toBe("2026-03-15");
		expect(clock.today({ at: Date.parse("2026-12-31T18:30:00.000Z") })).toBe("2027-01-01");
	});

	it.each([
		["2026-03-14T13:10:00Z", "18:40"],
		["2026-03-14T18:29:59.999Z", "23:59"],
		["2026-03-14T18:30:00.000Z", "00:00"],
		["2026-03-14T03:42:00Z", "09:12"],
	])("reads the time of %s in Asia/Kolkata", (at, time) => {
		expect(new Clock().timeOfDay({ at: Date.parse(at) })).toBe(time);
	});

	it("moves on each minute and runs no timer without a listener", () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-03-14T10:00:30Z"));
		const clock = new Clock();
		const listener = vi.fn();

		expect(vi.getTimerCount()).toBe(0);

		const unsubscribe = clock.subscribe(listener);
		expect(clock.snapshot()).toBe(Date.parse("2026-03-14T10:00:00Z"));

		vi.advanceTimersByTime(29_999);
		expect(listener).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);
		expect(listener).toHaveBeenCalledTimes(1);
		expect(clock.snapshot()).toBe(Date.parse("2026-03-14T10:01:00Z"));

		unsubscribe();
		expect(vi.getTimerCount()).toBe(0);
	});
});

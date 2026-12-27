import { describe, expect, it } from "vitest";
import { DayPhrases } from "./day-phrases";
import { makeDates, momentOn } from "./test-loans";

describe("DayPhrases", () => {
	const phrases = new DayPhrases();
	const dates = makeDates();

	it("counts one day in the singular", () => {
		expect(phrases.count(1)).toBe("1 day");
		expect(phrases.count(4)).toBe("4 days");
		expect(phrases.lateness(1)).toBe("1 day late");
		expect(phrases.lateness(4)).toBe("4 days late");
	});

	it.each([
		["2027-01-08", "today", "today"],
		["2027-01-09", "tomorrow", "by tomorrow"],
		["2027-01-10", "on Sunday", "by Sunday"],
		["2027-01-14", "on Thursday", "by Thursday"],
		["2027-01-15", "on 15\u00a0January", "by 15\u00a0January"],
	])("names %s after the verb", (date, on, by) => {
		expect(phrases.on(date, { dates })).toBe(on);
		expect(phrases.by(date, { dates })).toBe(by);
	});

	it("says how long ago, and takes a moment the server has not dated as today", () => {
		expect(phrases.since(null, { dates })).toBe("today");
		expect(phrases.since(momentOn("2027-01-07"), { dates })).toBe("yesterday");
		expect(phrases.since(momentOn("2027-01-05"), { dates })).toBe("3 days ago");
	});

	it.each([
		[0, "0"],
		[1, "1"],
		[2, "two"],
		[10, "ten"],
		[11, "11"],
	])("writes a count of %i as %s", (count, words) => {
		expect(phrases.inWords(count)).toBe(words);
	});
});

import { describe, expect, it } from "vitest";
import { LoanDates } from "./index";

/** Noon of 25 December 2026 in the community. */
const now = Date.parse("2026-12-25T06:30:00Z");
const dates = new LoanDates().at(now);

/** A low line stands where the line may not break, so that the tables show it. */
const marked = (written: string) => written.replaceAll("\u00a0", "_");

describe("DateWriter", () => {
	it.each([
		["2026-12-25T06:30:00Z", "2026-12-25"],
		["2026-12-25T18:29:59.999Z", "2026-12-25"],
		["2026-12-25T18:30:00Z", "2026-12-26"],
		["2026-12-31T18:30:00Z", "2027-01-01"],
	])("reads the day of %s in the community", (at, today) => {
		expect(new LoanDates().at(Date.parse(at)).today).toBe(today);
	});

	it.each([
		["2027-01-02", "2027-01-04", "2 to 4_Jan", "2 to 4_January"],
		["2026-12-29", "2027-01-01", "29_Dec to 1_Jan", "29_December to 1_January"],
		["2026-12-08", "2026-12-09", "8 to 9_Dec", "8 and 9_December"],
		["2026-12-31", "2027-01-01", "31_Dec to 1_Jan", "31_December and 1_January"],
		["2027-01-04", "2027-01-04", "4_Jan", "4_January"],
		["2028-02-28", "2028-03-01", "28_Feb to 1_Mar_2028", "28_February to 1_March_2028"],
		["2027-09-01", "2027-09-03", "1 to 3_Sep_2027", "1 to 3_September_2027"],
		// The year is left out up to 180 days either way and written from 181.
		["2027-06-23", "2027-06-23", "23_Jun", "23_June"],
		["2027-06-24", "2027-06-24", "24_Jun_2027", "24_June_2027"],
		["2026-06-28", "2026-06-28", "28_Jun", "28_June"],
		["2026-06-27", "2026-06-27", "27_Jun_2026", "27_June_2026"],
		["2025-12-12", "2025-12-13", "12 to 13_Dec_2025", "12 and 13_December_2025"],
		["2025-12-30", "2026-01-02", "30_Dec_2025 to 2_Jan_2026", "30_December_2025 to 2_January_2026"],
	])("writes %s to %s", (startDate, endDate, short, long) => {
		expect(marked(dates.short({ startDate, endDate }))).toBe(short);
		expect(marked(dates.long({ startDate, endDate }))).toBe(long);
	});

	it.each([
		["2027-01-04", "2027-01-04", "1 day"],
		["2026-12-30", "2027-01-01", "3 days"],
		["2028-02-28", "2028-03-01", "3 days"],
		["2027-02-28", "2027-03-01", "2 days"],
	])("counts %s to %s", (startDate, endDate, length) => {
		expect(dates.length({ startDate, endDate })).toBe(length);
	});

	it.each([
		[[], ""],
		[["2026-12-22"], "22_December"],
		[["2026-12-22", "2026-12-24"], "22 and 24_December"],
		[["2026-12-24", "2026-12-20", "2026-12-22"], "20, 22 and 24_December"],
		[["2026-12-20", "2026-12-24", "2026-12-20"], "20 and 24_December"],
		[["2026-12-31", "2027-01-02"], "31_December and 2_January"],
		[["2026-11-30", "2026-12-02", "2026-12-04"], "30_November, 2 and 4_December"],
		[["2025-12-29", "2025-12-31"], "29 and 31_December_2025"],
		[["2025-12-31", "2026-01-02"], "31_December_2025 and 2_January_2026"],
	])("lists %j", (days, words) => {
		expect(marked(dates.list(days))).toBe(words);
	});

	it.each([
		["2026-12-27", "Sun_27", "Sun_27_Dec"],
		["2026-12-28", "Mon_28", "Mon_28_Dec"],
		["2027-01-04", "Mon_4_Jan", "Mon_4_Jan"],
		["2027-12-27", "Mon_27_Dec_2027", "Mon_27_Dec_2027"],
	])("names the day %s", (date, plain, withMonth) => {
		expect(marked(dates.day(date))).toBe(plain);
		expect(marked(dates.day(date, { hasMonth: true }))).toBe(withMonth);
	});

	it.each([
		["2026-12-25", "today"],
		["2026-12-26", "tomorrow"],
		["2026-12-27", "Sunday"],
		["2026-12-31", "Thursday"],
		["2027-01-01", "1_January"],
		["2027-01-12", "12_January"],
		["2026-12-24", "24_December"],
		["2027-07-01", "1_July_2027"],
	])("names the deadline %s", (date, words) => {
		expect(marked(dates.deadline(date))).toBe(words);
	});

	it.each([
		["2026-12-25T03:42:00Z", "Today, 09:12", "Today"],
		["2026-12-24T18:30:00Z", "Today, 00:00", "Today"],
		["2026-12-24T18:29:00Z", "Yesterday, 23:59", "Yesterday"],
		["2026-12-24T13:10:00Z", "Yesterday, 18:40", "Yesterday"],
		["2026-12-22T11:50:00Z", "22_December, 17:20", "3 days ago"],
		["2026-12-12T11:50:00Z", "12_December, 17:20", "13 days ago"],
		["2025-12-12T11:50:00Z", "12_December_2025, 17:20", "378 days ago"],
		// The server's clock can run ahead, across midnight too.
		["2026-12-25T06:35:00Z", "Today, 12:05", "Today"],
		["2026-12-25T18:35:00Z", "Today, 00:05", "Today"],
	])("writes the moment %s", (at, moment, age) => {
		expect(marked(dates.moment(Date.parse(at)))).toBe(moment);
		expect(dates.age(Date.parse(at))).toBe(age);
	});

	it("writes today and yesterday in lower case inside a sentence", () => {
		const yesterday = Date.parse("2026-12-24T13:10:00Z");

		expect(dates.age(now, { isMidSentence: true })).toBe("today");
		expect(dates.age(yesterday, { isMidSentence: true })).toBe("yesterday");
		expect(dates.moment(yesterday, { isMidSentence: true })).toBe("yesterday, 18:40");
	});

	it.each([
		["2026-12-25", "Friday_25_December"],
		["2026-12-27", "Sunday_27_December"],
		["2027-01-03", "Sunday_3_January"],
		["2027-06-23", "Wednesday_23_June"],
		["2027-06-24", "Thursday_24_June_2027"],
		["2026-06-27", "Saturday_27_June_2026"],
	])("writes %s in full", (date, words) => {
		expect(marked(dates.full(date))).toBe(words);
	});

	it.each([
		["2026-12-25", "Today", 0],
		["2026-12-26", "Sat", 1],
		["2026-12-23", "Wed", -2],
		["2027-01-04", "Jan", 10],
		["2026-11-30", "Nov", -25],
	])("notes beside %s that it is %s, %i days from today", (date, note, days) => {
		expect(dates.dayNote(date)).toBe(note);
		expect(dates.daysUntil(date)).toBe(days);
	});
});

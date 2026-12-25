import { describe, expect, it } from "vitest";
import { booking } from "@/lib/booking";
import { positionAfter } from "./calendar-keys";

// A Wednesday, so the first page starts on 2027-03-01 and the last one ends on 2027-05-16.
const weeks = booking.weeksFor({ today: "2027-03-03" });
const after = (key: string, date: string, page: number) => positionAfter(key, { date, page, weeks });

describe("positionAfter", () => {
	it("moves by a day and by a week", () => {
		expect(after("ArrowRight", "2027-03-10", 0)).toEqual({ date: "2027-03-11", page: 0 });
		expect(after("ArrowLeft", "2027-03-08", 0)).toEqual({ date: "2027-03-07", page: 0 });
		expect(after("ArrowDown", "2027-03-10", 0)).toEqual({ date: "2027-03-17", page: 0 });
		expect(after("ArrowUp", "2027-03-10", 0)).toEqual({ date: "2027-03-03", page: 0 });
	});

	it("turns the page at an edge", () => {
		expect(after("ArrowRight", "2027-04-04", 0)).toEqual({ date: "2027-04-05", page: 1 });
		expect(after("ArrowUp", "2027-04-05", 1)).toEqual({ date: "2027-03-29", page: 0 });
		expect(after("ArrowDown", "2027-05-03", 1)).toEqual({ date: "2027-05-10", page: 2 });
		expect(after("ArrowUp", "2027-04-12", 2)).toEqual({ date: "2027-04-05", page: 1 });
	});

	it("stays at the first and the last day of the calendar", () => {
		expect(after("ArrowLeft", "2027-03-01", 0)).toEqual({ date: "2027-03-01", page: 0 });
		expect(after("ArrowRight", "2027-05-16", 2)).toEqual({ date: "2027-05-16", page: 2 });
		expect(after("PageUp", "2027-03-10", 0)).toEqual({ date: "2027-03-10", page: 0 });
		expect(after("PageDown", "2027-05-12", 2)).toEqual({ date: "2027-05-12", page: 2 });
	});

	it("goes to the Monday and the Sunday of the week", () => {
		expect(after("Home", "2027-03-10", 0)).toEqual({ date: "2027-03-08", page: 0 });
		expect(after("End", "2027-03-10", 0)).toEqual({ date: "2027-03-14", page: 0 });
	});

	it("turns the page and keeps the place in it", () => {
		expect(after("PageDown", "2027-03-10", 0)).toEqual({ date: "2027-04-14", page: 1 });
		expect(after("PageUp", "2027-04-14", 1)).toEqual({ date: "2027-03-10", page: 0 });
	});

	it("leaves other keys alone", () => {
		expect(after("Tab", "2027-03-10", 0)).toBeNull();
		expect(after("Enter", "2027-03-10", 0)).toBeNull();
	});
});

import { describe, expect, it } from "vitest";
import type { LoanActivity } from "../../../../shared/types";
import { DayPhrases } from "../day-phrases";
import { makeDates, makeIncomingLoan, makeReminder, momentOn } from "../test-loans";
import { ReminderNotes } from "./reminder-notes";

describe("ReminderNotes", () => {
	const reminders = new ReminderNotes({ phrases: new DayPhrases() });
	const dates = makeDates();
	const { today } = dates;
	const next = (date: string) => ({ date, text: "Next", isQuiet: true });
	const sent = (date: string) => ({ date, text: "Sent" });

	function late(activity: LoanActivity[], endDate = "2027-01-04") {
		return makeIncomingLoan("late", {
			status: "approved",
			startDate: "2026-12-15",
			endDate,
			isOverdue: true,
			daysOverdue: 4,
			activity,
		});
	}

	it("announces the first reminder before any went", () => {
		expect(reminders.of(late([]), { dates })).toEqual({
			label: "Reminders",
			days: [next("2027-01-08")],
			summary: "The first reminder goes today.",
		});
	});

	it("marks a reminder that went and the next one two days on", () => {
		expect(reminders.of(late([makeReminder("2027-01-07")]), { dates })).toEqual({
			label: "Reminders",
			days: [sent("2027-01-07"), next("2027-01-09")],
			summary: "A reminder went on 7\u00a0January.\nThe next goes tomorrow.",
		});
	});

	it("lists several in the order of their days", () => {
		const loan = late([makeReminder("2027-01-07"), makeReminder("2027-01-05")]);

		expect(reminders.of(loan, { dates })?.summary).toBe(
			"Reminders went on 5 and 7\u00a0January.\nThe next goes tomorrow.",
		);
	});

	it("names a later day by its weekday", () => {
		expect(reminders.of(late([makeReminder("2027-01-08")]), { dates })?.summary).toBe(
			"A reminder went on 8\u00a0January.\nThe next goes on Sunday.",
		);
	});

	it("announces none after the last the policy allows", () => {
		const days = ["21", "23", "25", "27", "29", "31"].map((day) => `2026-12-${day}`);
		const loan = late(days.map((date) => makeReminder(date)), "2026-12-20");

		expect(reminders.of(loan, { dates })).toEqual({
			label: "Reminders",
			days: days.map(sent),
			summary: "Reminders went on 21, 23, 25, 27, 29 and 31\u00a0December.",
		});
		expect(reminders.nextDate(loan, { today })).toBeNull();
	});

	it("has nothing to say when every reminder is claimed and none sent", () => {
		const activity = Array.from({ length: 6 }, () => makeReminder("2027-01-05", "claimed"));

		expect(reminders.of(late(activity), { dates })).toBeUndefined();
	});

	it("makes up a missed run today", () => {
		const loan = late([makeReminder("2027-01-03")], "2027-01-01");

		expect(reminders.of(loan, { dates })?.days).toEqual([sent("2027-01-03"), next("2027-01-08")]);
		expect(reminders.of(loan, { dates })?.summary).toBe(
			"A reminder went on 3\u00a0January.\nThe next goes today.",
		);
	});

	it.each(["failed", "dead"] as const)("neither marks nor counts a %s reminder", (status) => {
		expect(reminders.of(late([makeReminder("2027-01-07", status)]), { dates })?.summary).toBe(
			"The first reminder goes today.",
		);

		const loan = late([makeReminder("2027-01-07"), makeReminder("2027-01-08", status)]);

		expect(reminders.nextDate(loan, { today })).toBe("2027-01-09");
	});

	it.each(["claimed", "unconfirmed"] as const)("counts a %s reminder without marking it", (status) => {
		expect(reminders.of(late([makeReminder("2027-01-07", status)]), { dates })).toEqual({
			label: "Reminders",
			days: [next("2027-01-09")],
			summary: "The next goes tomorrow.",
		});
	});

	it("marks one day once", () => {
		const loan = late([makeReminder("2027-01-07"), makeReminder("2027-01-07")]);

		expect(reminders.of(loan, { dates })).toEqual({
			label: "Reminders",
			days: [sent("2027-01-07"), next("2027-01-09")],
			summary: "Reminders went on 7\u00a0January.\nThe next goes tomorrow.",
		});
	});

	it("dates a reminder by when it went, not by when its row was made", () => {
		const reminder = { ...makeReminder("2027-01-08"), sentAt: momentOn("2027-01-07") };

		expect(reminders.of(late([reminder]), { dates })?.days[0]).toEqual(sent("2027-01-07"));
	});

	it("says nothing about a loan that is not late", () => {
		const loan = makeIncomingLoan("out", { status: "approved", startDate: "2027-01-06" });

		expect(reminders.of(loan, { dates })).toBeUndefined();
		expect(reminders.nextDate(loan, { today })).toBeNull();
	});
});

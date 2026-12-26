import { describe, expect, it } from "vitest";
import { DayPhrases } from "../day-phrases";
import { LoanPhases } from "../phases";
import { LoanStrips } from "../strips";
import { makeBorrowedLoan, makeDates, makeReminder, momentOn } from "../test-loans";
import { BorrowedLoans } from "./index";

describe("BorrowedLoans", () => {
	const phases = new LoanPhases();
	const phrases = new DayPhrases();
	const borrowed = new BorrowedLoans({ phases, phrases, strips: new LoanStrips({ phases, phrases }) });
	const dates = makeDates();
	const late = {
		status: "approved",
		startDate: "2027-01-01",
		endDate: "2027-01-04",
		isOverdue: true,
		daysOverdue: 4,
	} as const;

	const summaryOf = (changes: Parameters<typeof makeBorrowedLoan>[1]) =>
		borrowed.summary({ loan: makeBorrowedLoan("one", changes), dates });

	it("names the lender, and says when the admins vouch for them", () => {
		expect(summaryOf({}).specifications).toEqual(["Hand tools", "Condition good", "From Ada N."]);
		expect(summaryOf({ lender: { isTrustedLender: true } }).specifications[2]).toBe(
			"From Ada N., Trusted Lender",
		);
	});

	it("waits for the lender's answer", () => {
		expect(summaryOf({})).toMatchObject({
			title: "You asked for 10 to 12\u00a0January.",
			subtitle: "Ada N. has not answered yet.",
			note: null,
			strip: { label: "You asked for 10 to 12\u00a0January.", bars: [{ label: "Requested", state: "asks" }] },
		});
	});

	it("words a waiting request from its days and its lender alone", () => {
		const request = {
			startDate: "2027-01-10",
			endDate: "2027-01-12",
			lender: { firstName: "Ada", lastInitial: "N" },
		};

		expect(borrowed.waitingWords(request, { dates })).toEqual({
			title: "You asked for 10 to 12\u00a0January.",
			subtitle: "Ada N. has not answered yet.",
		});
	});

	it.each([
		{
			status: "requested",
			done: "Request cancelled. Ada N. gets an email.",
			failed: "The request was not cancelled.",
		},
		{
			status: "approved",
			done: "Loan cancelled. Ada N. gets an email.",
			failed: "The loan was not cancelled.",
		},
	] as const)("words the cancellation at status $status", ({ status, done, failed }) => {
		expect(borrowed.cancellationWords(makeBorrowedLoan("one", { status }))).toEqual({ done, failed });
	});

	it("says when to pick a booked tool up", () => {
		expect(summaryOf({ status: "approved" })).toMatchObject({
			title: "Pick it up from Ada on Sunday.",
			subtitle: null,
			note: "Cancelling sends Ada N. an email.",
			strip: {
				label: "You have it booked for 10 to 12\u00a0January.",
				bars: [{ label: "Approved", state: "approved" }],
			},
		});
	});

	it("says when to give a tool back", () => {
		expect(summaryOf({ status: "approved", startDate: "2027-01-06", endDate: "2027-01-10" })).toMatchObject({
			title: "Give it back to Ada by Sunday.",
			note: "Ada N. marks it returned. If it is late, you get a reminder every 2 days.",
			strip: {
				label: "You have it for 6 to 10\u00a0January.",
				bars: [{ label: "You have it", note: "Until Sun\u00a010", state: "out" }],
			},
		});
	});

	it("says how late a tool is and that reminders go on", () => {
		expect(summaryOf(late)).toMatchObject({
			title: "You are 4 days late.",
			note: "Ada N. marks it returned. Until then you get a reminder every 2 days.",
			strip: {
				label: "You had it for 1 to 4\u00a0January and are 4 days late.",
				bars: [
					{ label: "You have it", state: "out" },
					{ label: "4 days late", state: "late" },
				],
				notes: { label: "Reminders" },
			},
		});
	});

	it("promises no reminder after the last one", () => {
		const activity = Array.from({ length: 6 }, () => makeReminder("2027-01-05"));

		expect(summaryOf({ ...late, activity }).note).toBe("Ada N. marks it returned.");
	});

	it.each([
		{
			ending: "a returned loan",
			changes: { status: "returned", startDate: "2027-01-01", returnedAt: momentOn("2027-01-07") },
			title: "Ada marked it returned yesterday.",
		},
		{
			ending: "a loan returned before its first day",
			changes: { status: "returned", returnedAt: momentOn("2027-01-07") },
			title: "Ada called this loan off.",
		},
		{ ending: "a declined request", changes: { status: "declined" }, title: "Your request was declined." },
		{
			ending: "a cancelled request",
			changes: { status: "cancelled" },
			title: "You cancelled this request.",
		},
		{
			ending: "a cancelled loan",
			changes: { status: "cancelled", decidedAt: momentOn("2027-01-07") },
			title: "You cancelled this loan.",
		},
		{
			ending: "an expired request",
			changes: { status: "expired" },
			title: "Your request expired without an answer.",
		},
	] as const)("says how $ending ended", ({ changes, title }) => {
		expect(summaryOf(changes)).toMatchObject({ title, subtitle: null, note: null, strip: null });
	});
});

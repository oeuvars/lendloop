import { describe, expect, it } from "vitest";
import { LoanPhases } from "./phases";
import { momentOn } from "./test-loans";

describe("LoanPhases", () => {
	const phases = new LoanPhases();
	const today = "2027-01-08";
	const range = { startDate: "2027-01-06", endDate: "2027-01-10" };

	it.each([
		["requested", false, "2027-01-10", "requested"],
		["approved", false, "2027-01-09", "booked"],
		["approved", false, "2027-01-08", "out"],
		["approved", false, "2027-01-06", "out"],
		["approved", true, "2027-01-01", "late"],
		["returned", false, "2027-01-01", "closed"],
		["declined", false, "2027-01-10", "closed"],
		["cancelled", false, "2027-01-10", "closed"],
		["expired", false, "2027-01-01", "closed"],
	] as const)("reads a %s loan, overdue %s, from %s as %s", (status, isOverdue, startDate, phase) => {
		expect(phases.phaseOf({ status, isOverdue, startDate }, { today })).toBe(phase);
	});

	it("looks to the first day of a loan that has not started and to the last day of any other", () => {
		const next = (status: "requested" | "approved" | "returned", startDate: string, isOverdue = false) =>
			phases.nextDate({ ...range, status, startDate, isOverdue }, { today });

		expect(next("requested", "2027-01-09")).toBe("2027-01-09");
		expect(next("approved", "2027-01-09")).toBe("2027-01-09");
		expect(next("approved", "2027-01-06")).toBe("2027-01-10");
		expect(next("approved", "2027-01-06", true)).toBe("2027-01-10");
		expect(next("returned", "2027-01-06")).toBe("2027-01-10");
	});

	it("lets a late loan reach today", () => {
		expect(phases.lastDay({ isOverdue: true, endDate: "2027-01-04" }, { today })).toBe(today);
		expect(phases.lastDay({ isOverdue: false, endDate: "2027-01-10" }, { today })).toBe("2027-01-10");
	});

	it.each([
		["returned", "2027-01-09", momentOn("2027-01-07"), true],
		["returned", "2027-01-07", momentOn("2027-01-07"), false],
		["returned", "2027-01-09", null, true],
		["returned", "2027-01-06", null, false],
		["cancelled", "2027-01-09", null, false],
	] as const)("tells whether a %s loan from %s was called off", (status, startDate, returnedAt, isOff) => {
		expect(phases.isCalledOff({ status, startDate, returnedAt }, { today })).toBe(isOff);
	});

	it.each([
		["requested", true],
		["approved", true],
		["returned", false],
		["declined", false],
		["cancelled", false],
		["expired", false],
	] as const)("tells whether a %s loan is open", (status, isOpen) => {
		expect(phases.isOpen({ status })).toBe(isOpen);
	});

	it.each([
		["approved", false, "2027-01-09", "2027-01-10", true, "2027-01-09"],
		["approved", false, "2027-01-08", "2027-01-10", true, "2027-01-08"],
		["approved", false, "2027-01-08", "2027-01-08", false, "2027-01-08"],
		["approved", false, "2027-01-06", "2027-01-10", false, "2027-01-10"],
		["approved", true, "2027-01-01", "2027-01-04", false, "2027-01-04"],
		["requested", false, "2027-01-14", "2027-01-16", false, "2027-01-14"],
		["returned", false, "2027-01-09", "2027-01-10", false, "2027-01-10"],
	] as const)(
		"reads a %s loan, overdue %s, from %s to %s",
		(status, isOverdue, startDate, endDate, isToPickUp, handoverDate) => {
			const loan = { status, isOverdue, startDate, endDate };

			expect(phases.isToPickUp(loan, { today })).toBe(isToPickUp);
			expect(phases.handoverDate(loan, { today })).toBe(handoverDate);
		},
	);
});

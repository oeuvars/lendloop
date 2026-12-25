import { describe, expect, it } from "vitest";
import type { Loan } from "../../../../shared/types";
import { DayPhrases } from "../day-phrases";
import { LoanPhases } from "../phases";
import { makeDates, makeIncomingLoan, makeReminder, momentOn } from "../test-loans";
import { LoanStrips } from "./index";

describe("LoanStrips", () => {
	const strips = new LoanStrips({ phases: new LoanPhases(), phrases: new DayPhrases() });
	const dates = makeDates();
	const describeLoan = ({ loanId }: Loan) => ({ label: loanId, sentence: `${loanId}.` });
	const late = {
		status: "approved",
		startDate: "2027-01-02",
		endDate: "2027-01-04",
		isOverdue: true,
		daysOverdue: 4,
	} as const;

	function approved(id: string, startDate: string, endDate: string) {
		return makeIncomingLoan(id, { status: "approved", startDate, endDate });
	}

	it("shows the days around the loan it is about", () => {
		const strip = strips.make({ about: [makeIncomingLoan("asked")], dates, describe: describeLoan });

		expect(strip).toMatchObject({ startDate: "2027-01-09", dayCount: 7, label: "asked." });
		expect(strip.bars).toMatchObject([{ id: "asked", state: "asks", label: "asked" }]);
		expect(strip.notes).toBeUndefined();
	});

	it("lets a late loan reach today", () => {
		// The server has claimed every reminder the loan gets, so no note stretches the days.
		const activity = Array.from({ length: 6 }, () => makeReminder("2027-01-05", "claimed"));
		const loan = makeIncomingLoan("late", { ...late, activity });

		const strip = strips.make({ about: [loan], dates, describe: describeLoan });

		expect(strip).toMatchObject({ startDate: "2027-01-02", dayCount: 7 });
		expect(strip.notes).toBeUndefined();
	});

	it("makes room for the reminders of a late loan", () => {
		const loan = makeIncomingLoan("late", {
			...late,
			startDate: "2027-01-01",
			activity: [makeReminder("2027-01-07")],
		});

		const strip = strips.make({ about: [loan], dates, describe: describeLoan });

		expect(strip).toMatchObject({ startDate: "2027-01-01", dayCount: 14 });
		expect(strip.notes?.days.map(({ date }) => date)).toEqual(["2027-01-07", "2027-01-09"]);
	});

	it("shows two weeks from the day it is told", () => {
		const strip = strips.make({
			about: [makeIncomingLoan("asked")],
			startDate: "2027-01-09",
			dates,
			describe: describeLoan,
		});

		expect(strip).toMatchObject({ startDate: "2027-01-09", dayCount: 14 });
	});

	it("draws and names only the other loans with a day in view", () => {
		// The days shown are 9 to 15 January.
		const strip = strips.make({
			about: [makeIncomingLoan("asked")],
			others: [
				approved("after", "2027-01-15", "2027-01-16"),
				approved("too-late", "2027-01-16", "2027-01-18"),
				approved("before", "2027-01-07", "2027-01-09"),
				approved("too-early", "2027-01-05", "2027-01-08"),
			],
			dates,
			describe: describeLoan,
		});

		expect(strip.bars.map(({ id }) => id)).toEqual(["before", "asked", "after"]);
		expect(strip.label).toBe("before. asked. after.");
		expect(strip).toMatchObject({ startDate: "2027-01-09", dayCount: 7 });
	});

	it("draws a late loan of somebody else on the days it still takes", () => {
		const strip = strips.make({
			about: [makeIncomingLoan("asked", { startDate: "2027-01-09", endDate: "2027-01-11" })],
			others: [makeIncomingLoan("late", late)],
			dates,
			describe: describeLoan,
		});

		expect(strip.label).toBe("late. asked.");
		expect(strip.bars.map(({ id }) => id)).toEqual(["late", "late-late", "asked"]);
		expect(strip.notes).toBeUndefined();
	});

	it("puts loans that start on one day in the order they were asked for", () => {
		const strip = strips.make({
			about: [
				makeIncomingLoan("second"),
				makeIncomingLoan("first", { requestedAt: momentOn("2027-01-05") }),
			],
			dates,
			describe: describeLoan,
		});

		expect(strip.label).toBe("first. second.");
	});

	it("says when the next reminder goes", () => {
		const loan = makeIncomingLoan("late", late);

		expect(strips.nextReminderDate(loan, { today: dates.today })).toBe("2027-01-08");
	});
});

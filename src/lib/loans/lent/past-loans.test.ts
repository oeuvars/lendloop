import { describe, expect, it } from "vitest";
import type { IncomingLoan } from "../../../../shared/types";
import { DayPhrases } from "../day-phrases";
import { makeDates, makeIncomingLoan } from "../test-loans";
import { PastLoans } from "./past-loans";

describe("PastLoans", () => {
	const pastLoans = new PastLoans({ phrases: new DayPhrases() });
	const dates = makeDates();
	const out = { status: "approved", startDate: "2027-01-06" } as const;
	const drill = makeIncomingLoan("drill", { ...out, tool: "Cordless drill", endDate: "2027-01-11" });
	const tape = makeIncomingLoan("tape", { ...out, tool: "Tape measure", endDate: "2027-01-10" });
	const sander = makeIncomingLoan("sander", {
		...out,
		tool: "Orbital sander",
		endDate: "2027-01-07",
		isOverdue: true,
		daysOverdue: 1,
	});

	function request(holds: IncomingLoan[], history = { returnedCount: 0, returnedLateCount: 0 }) {
		const currentLoanIds = holds.map(({ loanId }) => loanId);

		return makeIncomingLoan("asked", { borrower: { history, currentLoanIds } });
	}

	it.each([
		[0, 0, "None"],
		[1, 0, "1 from you, back on time"],
		[1, 1, "1 from you, back late"],
		[4, 0, "4 from you, all back on time"],
		[4, 1, "4 from you, 1 of them late"],
		[4, 4, "4 from you, all back late"],
	])("sums up %i past loans with %i late", (returnedCount, returnedLateCount, words) => {
		const loan = request([], { returnedCount, returnedLateCount });

		expect(pastLoans.describe(loan, { loans: [], dates })).toBe(words);
	});

	it("says until when the borrower has a tool", () => {
		const loans = [drill, tape];

		expect(pastLoans.describe(request([drill]), { loans, dates })).toBe(
			"None, has your Cordless drill until Monday",
		);
	});

	it("says how late the borrower is with a tool", () => {
		expect(pastLoans.describe(request([sander]), { loans: [sander], dates })).toBe(
			"None, has your Orbital sander, 1 day late",
		);
	});

	it("names two tools by their end dates", () => {
		expect(pastLoans.describe(request([drill, tape]), { loans: [drill, tape], dates })).toBe(
			"None, has your Tape measure until Sunday and your Cordless drill until Monday",
		);
	});

	it("names a late tool after one that is not, though it was due first", () => {
		const loans = [sander, drill];

		expect(pastLoans.describe(request(loans), { loans, dates })).toBe(
			"None, has your Cordless drill until Monday and your Orbital sander, 1 day late",
		);
	});

	it("leaves out a tool that was just marked returned", () => {
		const loans = [{ ...drill, status: "returned" as const }];

		expect(pastLoans.describe(request([drill]), { loans, dates })).toBe("None");
	});

	it.each([
		[0, 0, "Ada has not borrowed from you before."],
		[1, 0, "Ada brought back 1 loan on time."],
		[1, 1, "Ada brought back 1 loan late."],
		[2, 0, "Ada brought back 2 of 2 loans on time."],
		[3, 1, "Ada brought back 2 of 3 loans on time."],
		[2, 2, "Ada brought back 2 of 2 loans late."],
	])("writes %i past loans with %i late as a sentence", (returnedCount, returnedLateCount, words) => {
		const loan = request([], { returnedCount, returnedLateCount });

		expect(pastLoans.sentenceAbout(loan, { loans: [], dates })).toBe(words);
	});

	it("says only what a borrower with no loan brought back has now", () => {
		expect(pastLoans.sentenceAbout(request([drill]), { loans: [drill], dates })).toBe(
			"Ada has a tool of yours until Monday.",
		);
		expect(pastLoans.sentenceAbout(request([sander]), { loans: [sander], dates })).toBe(
			"Ada is 1 day late with a tool of yours.",
		);
	});

	it("adds the tool the borrower has now after the loans brought back", () => {
		const history = { returnedCount: 2, returnedLateCount: 0 };
		const today = { ...drill, endDate: "2027-01-08" };

		expect(pastLoans.sentenceAbout(request([drill], history), { loans: [drill], dates })).toBe(
			"Ada brought back 2 of 2 loans on time, and has a tool of yours until Monday.",
		);
		expect(pastLoans.sentenceAbout(request([today], history), { loans: [today], dates })).toBe(
			"Ada brought back 2 of 2 loans on time, and has a tool of yours until today.",
		);
		expect(pastLoans.sentenceAbout(request([sander], history), { loans: [sander], dates })).toBe(
			"Ada brought back 2 of 2 loans on time, and is 1 day late with a tool of yours.",
		);
	});

	it("counts several tools the borrower has now, and says when one of them is late", () => {
		const history = { returnedCount: 1, returnedLateCount: 0 };
		const onTime = [drill, tape];
		const oneLate = [drill, sander];

		expect(pastLoans.sentenceAbout(request(onTime, history), { loans: onTime, dates })).toBe(
			"Ada brought back 1 loan on time, and has two tools of yours now.",
		);
		expect(pastLoans.sentenceAbout(request(oneLate, history), { loans: oneLate, dates })).toBe(
			"Ada brought back 1 loan on time, and is late with a tool of yours.",
		);
	});

	it("counts the tools the borrower is late with when there are several of them", () => {
		const late = { ...tape, isOverdue: true, daysOverdue: 2, endDate: "2027-01-06" };
		const loans = [drill, sander, late];

		expect(pastLoans.sentenceAbout(request(loans), { loans, dates })).toBe(
			"Ada is late with two tools of yours.",
		);
	});

	it("leaves a tool that was just marked returned out of the sentence", () => {
		const loans = [{ ...drill, status: "returned" as const }];

		expect(pastLoans.sentenceAbout(request([drill]), { loans, dates })).toBe(
			"Ada has not borrowed from you before.",
		);
	});
});

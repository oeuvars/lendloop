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
});

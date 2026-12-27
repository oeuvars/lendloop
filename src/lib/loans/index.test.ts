import { describe, expect, it } from "vitest";
import { HOME_VISITS } from "./home/constants";
import { LoanBook } from "./index";
import { makeDates, makeIncomingLoan } from "./test-loans";

describe("LoanBook", () => {
	const book = new LoanBook();

	it("shows an overdue loan as overdue and any other by its status", () => {
		expect(book.statusOf({ status: "approved", isOverdue: true })).toBe("overdue");
		expect(book.statusOf({ status: "approved", isOverdue: false })).toBe("approved");
		expect(book.statusOf({ status: "returned", isOverdue: false })).toBe("returned");
	});

	it("counts one day in the singular", () => {
		expect(book.describeLateness(1)).toBe("1 day late");
		expect(book.describeLateness(3)).toBe("3 days late");
	});

	it("carries a visit to Home from one look to the next", () => {
		const lists = { incoming: [makeIncomingLoan("asked")], borrowed: [] };
		const visit = book.continuedHomeVisit(HOME_VISITS.UNSEEN, lists);

		expect(book.continuedHomeVisit(visit, lists)).toBe(visit);
		expect(book.homeDay({ ...lists, visit, dates: makeDates() })?.headline).toBe("Ada waits for your answer.");
	});
});

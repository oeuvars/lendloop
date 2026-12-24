import { describe, expect, it } from "vitest";
import { LoanBook } from "./index";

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
});

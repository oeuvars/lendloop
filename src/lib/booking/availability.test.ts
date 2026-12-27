import { describe, expect, it } from "vitest";
import { loanDates } from "@/lib/dates";
import type { Id } from "../../../convex/_generated/dataModel";
import type { LoanStatus } from "../../../shared/types";
import { Availability } from "./availability";

const toolId = "kayak" as Id<"tools">;
// Noon on Wednesday 2027-03-03 in the community.
const dates = loanDates.at(Date.UTC(2027, 2, 3, 6, 30));
const availability = new Availability();
const onLoan = { toolId, isOnLoan: true, dueDate: "2027-03-09" };
const late = { toolId, isOnLoan: true, dueDate: null };
const free = { toolId, isOnLoan: false, dueDate: null };

function loan({
	status,
	startDate = "2027-03-01",
	isOverdue = false,
	of = toolId,
}: {
	status: LoanStatus;
	startDate?: string;
	isOverdue?: boolean;
	of?: Id<"tools">;
}) {
	return {
		tool: { toolId: of, name: "Kayak", category: "other" as const, condition: "good" as const, isListed: true, photo: null },
		status,
		startDate,
		isOverdue,
	};
}

function statusOf(tool: typeof onLoan | typeof late | typeof free, loans: ReturnType<typeof loan>[] = []) {
	return availability.of({ tool, loans, dates }).status;
}

describe("Availability.of", () => {
	it("says a free tool is available", () => {
		expect(availability.of({ tool: free, loans: [], dates })).toEqual({ status: "Available", tone: "normal" });
	});

	it("says when a tool that is out is due back, and nothing of a day once it is late", () => {
		expect(availability.of({ tool: onLoan, loans: [], dates })).toEqual({
			status: "Back Tue\u00a09",
			tone: "normal",
		});
		expect(availability.of({ tool: late, loans: [], dates })).toEqual({ status: "On loan", tone: "normal" });
	});

	it("says the person has a tool from the first day of their loan", () => {
		expect(statusOf(onLoan, [loan({ status: "approved", startDate: "2027-03-03" })])).toBe("You have it");
		expect(statusOf(free, [loan({ status: "approved", startDate: "2027-03-04" })])).toBe("Available");
	});

	it("keeps saying so while their own loan is late", () => {
		expect(statusOf(late, [loan({ status: "approved", isOverdue: true })])).toBe("You have it");
	});

	it("does not say so while an earlier borrower is still late with it", () => {
		expect(statusOf(late, [loan({ status: "approved", startDate: "2027-03-03" })])).toBe("On loan");
	});

	it("says a request waits, ahead of what the tool is doing", () => {
		expect(availability.of({ tool: onLoan, loans: [loan({ status: "requested" })], dates })).toEqual({
			status: "Requested",
			tone: "pending",
		});
	});

	it("says they have it ahead of a second request", () => {
		const loans = [loan({ status: "requested" }), loan({ status: "approved" })];

		expect(statusOf(onLoan, loans)).toBe("You have it");
	});

	it("reads the loans of this tool only", () => {
		expect(statusOf(free, [loan({ status: "requested", of: "rake" as Id<"tools"> })])).toBe("Available");
	});
});

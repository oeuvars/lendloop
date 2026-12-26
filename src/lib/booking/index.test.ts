import { describe, expect, it } from "vitest";
import type { Id } from "../../../convex/_generated/dataModel";
import { LOAN_POLICY } from "../../../shared/constants";
import type { LoanStatus } from "../../../shared/types";
import { booking } from "./index";

const toolId = "drill" as Id<"tools">;
const tool = { toolId, isOwn: false };

function loan({ of, status = "requested" }: { of: string; status?: LoanStatus }) {
	return {
		loanId: `loan-${of}` as Id<"loans">,
		tool: {
			toolId: of as Id<"tools">,
			name: of,
			category: "other" as const,
			condition: "good" as const,
			isListed: true,
			photo: null,
		},
		status,
		startDate: "2027-01-04",
		endDate: "2027-01-06",
	};
}

function waitingFor(count: number) {
	return Array.from({ length: count }, (_, index) => loan({ of: `other-${index}` }));
}

describe("booking.blockerFor", () => {
	it("lets a person with room ask", () => {
		const loans = waitingFor(LOAN_POLICY.MAX_OPEN_REQUESTS - 1);

		expect(booking.blockerFor({ tool, loans })).toBeNull();
	});

	it("puts the owner before every other reason", () => {
		const loans = [loan({ of: toolId }), ...waitingFor(LOAN_POLICY.MAX_OPEN_REQUESTS)];

		expect(booking.blockerFor({ tool: { toolId, isOwn: true }, loans })).toEqual({ kind: "own-tool" });
	});

	it("gives the loan and the dates of a request that waits for this tool", () => {
		const loans = [...waitingFor(LOAN_POLICY.MAX_OPEN_REQUESTS), loan({ of: toolId })];

		expect(booking.blockerFor({ tool, loans })).toEqual({
			kind: "already-requested",
			loanId: "loan-drill",
			dates: { startDate: "2027-01-04", endDate: "2027-01-06" },
		});
	});

	it("stops at the most open requests", () => {
		const loans = waitingFor(LOAN_POLICY.MAX_OPEN_REQUESTS);

		expect(booking.blockerFor({ tool, loans })).toEqual({ kind: "too-many-requests" });
	});

	it("counts only requests that still wait", () => {
		const loans = (["approved", "declined", "cancelled", "expired", "returned"] as const).map((status) =>
			loan({ of: toolId, status }),
		);

		expect(booking.blockerFor({ tool, loans })).toBeNull();
	});
});

describe("booking.problemWith", () => {
	const today = "2027-01-04";
	const bookedRanges = [{ startDate: "2027-01-10", endDate: "2027-01-12" }];
	const problemWith = (startDate: string, endDate: string) =>
		booking.problemWith({ range: { startDate, endDate }, today, bookedRanges });

	it("asks for dates", () => {
		expect(booking.problemWith({ range: undefined, today, bookedRanges })).toBe("missing");
	});

	it("refuses a range that starts before today", () => {
		expect(problemWith("2027-01-03", "2027-01-05")).toBe("passed");
		expect(problemWith(today, today)).toBeNull();
	});

	it("refuses a range that shares any day with a booking", () => {
		expect(problemWith("2027-01-08", "2027-01-10")).toBe("booked");
		expect(problemWith("2027-01-12", "2027-01-14")).toBe("booked");
		expect(problemWith("2027-01-11", "2027-01-11")).toBe("booked");
		expect(problemWith("2027-01-09", "2027-01-13")).toBe("booked");
		expect(problemWith("2027-01-08", "2027-01-09")).toBeNull();
		expect(problemWith("2027-01-13", "2027-01-14")).toBeNull();
	});
});

import { describe, expect, it } from "vitest";
import { loanDates } from "@/lib/dates";
import type { Id } from "../../../convex/_generated/dataModel";
import type { IncomingLoan, Listing, LoanStatus } from "../../../shared/types";
import { tools } from "./index";

/** A Wednesday, late in the morning in the community. */
const dates = loanDates.at(Date.parse("2027-03-10T06:00:00Z"));

const toolId = "trimmer" as Id<"tools">;

const listing: Listing = {
	toolId,
	name: "Hedge trimmer",
	category: "garden",
	condition: "fair",
	description: "",
	isOnLoan: false,
	isListed: true,
	canRemove: true,
	removedBy: null,
	removedAt: null,
	photo: null,
};

const kept: Listing = { ...listing, canRemove: false };

function loan({
	startDate,
	endDate,
	status = "approved",
	daysOverdue = 0,
	firstName = "Asha",
	on = toolId,
}: {
	startDate: string;
	endDate: string;
	status?: LoanStatus;
	daysOverdue?: number;
	firstName?: string;
	on?: Id<"tools">;
}) {
	return {
		tool: { toolId: on },
		startDate,
		endDate,
		status,
		isOverdue: daysOverdue > 0,
		daysOverdue,
		borrower: { firstName, lastInitial: "B" },
	} as IncomingLoan;
}

const standing = (loans: IncomingLoan[], of: Listing = listing) => tools.standingOf(of, { loans, dates });

describe("tools.standingOf, a tool that is in", () => {
	it("is available", () => {
		expect(standing([])).toEqual({
			status: { label: "Available", tone: "normal" },
			specifications: ["Available"],
			removalBlocker: null,
		});
	});

	it("says from when it is booked, by the loan that starts first", () => {
		const { status, specifications } = standing([
			loan({ startDate: "2027-04-05", endDate: "2027-04-06" }),
			loan({ startDate: "2027-03-11", endDate: "2027-03-12" }),
		]);

		expect(status).toEqual({ label: "Available", tone: "normal" });
		expect(specifications).toEqual(["Available", "Booked from Thu\u00a011\u00a0Mar"]);
	});

	it("counts the requests that wait, on this tool only", () => {
		const asks = { startDate: "2027-03-15", endDate: "2027-03-16", status: "requested" } as const;
		const elsewhere = loan({ ...asks, on: "ladder" as Id<"tools"> });

		expect(standing([loan(asks), elsewhere]).specifications).toEqual(["Available", "1 request to answer"]);
		expect(standing([loan(asks), loan(asks)]).specifications).toEqual(["Available", "2 requests to answer"]);
	});

	it("takes no notice of loans that are over or were turned down", () => {
		const closed = (["declined", "cancelled", "expired", "returned"] as const).map((status) =>
			loan({ startDate: "2027-03-09", endDate: "2027-03-12", status }),
		);

		expect(standing(closed).specifications).toEqual(["Available"]);
	});
});

describe("tools.standingOf, a tool that is out", () => {
	it.each([
		["2027-03-10", "2027-03-12", "Back Fri\u00a012", "Back Fri\u00a012\u00a0Mar"],
		["2027-03-08", "2027-03-10", "Back Wed\u00a010", "Back Wed\u00a010\u00a0Mar"],
		["2027-03-09", "2027-04-05", "Back Mon\u00a05\u00a0Apr", "Back Mon\u00a05\u00a0Apr"],
	])("is out from %s to %s", (startDate, endDate, label, due) => {
		const { status, specifications } = standing([loan({ startDate, endDate })]);

		expect(status).toEqual({ label, tone: "normal" });
		expect(specifications).toEqual(["Asha B. has it", due]);
	});

	it("is in until the day the loan starts", () => {
		const { specifications } = standing([loan({ startDate: "2027-03-11", endDate: "2027-03-11" })]);

		expect(specifications).toEqual(["Available", "Booked from Thu\u00a011\u00a0Mar"]);
	});

	it.each([
		[1, "1 day late"],
		[4, "4 days late"],
	])("at %i days past its end date reads %s", (daysOverdue, lateness) => {
		const late = loan({ startDate: "2027-03-01", endDate: "2027-03-05", daysOverdue });

		expect(standing([late])).toEqual({
			status: { label: lateness, tone: "alert" },
			specifications: ["Asha B. has it", lateness],
			removalBlocker: null,
		});
	});

	it("stays with a late borrower when the next loan has started too", () => {
		const next = loan({ startDate: "2027-03-09", endDate: "2027-03-12", firstName: "Rohan" });
		const late = loan({ startDate: "2027-03-02", endDate: "2027-03-08", daysOverdue: 2 });

		expect(standing([next, late]).specifications).toEqual(["Asha B. has it", "2 days late"]);
	});

	it("lists the requests after who has it", () => {
		const out = loan({ startDate: "2027-03-09", endDate: "2027-03-12" });
		const asks = loan({ startDate: "2027-03-20", endDate: "2027-03-21", status: "requested" });

		expect(standing([asks, out]).specifications).toEqual([
			"Asha B. has it",
			"Back Fri\u00a012\u00a0Mar",
			"1 request to answer",
		]);
	});
});

describe("tools.standingOf, a listing that has to stay", () => {
	const reason = (loans: IncomingLoan[]) => standing(loans, kept).removalBlocker;

	it("waits for the borrower who has the tool", () => {
		const sentence = "You can remove this listing once Asha B. brings it back.";

		expect(reason([loan({ startDate: "2027-03-10", endDate: "2027-03-11" })])).toBe(sentence);
		expect(reason([loan({ startDate: "2027-03-01", endDate: "2027-03-09", daysOverdue: 1 })])).toBe(sentence);
	});

	it("waits for a loan that has not started", () => {
		expect(reason([loan({ startDate: "2027-03-11", endDate: "2027-03-12" })])).toBe(
			"You can remove this listing once the loan to Asha B. is over.",
		);
	});

	it("counts several approved loans", () => {
		const loans = [
			loan({ startDate: "2027-03-09", endDate: "2027-03-10" }),
			loan({ startDate: "2027-03-20", endDate: "2027-03-21" }),
			loan({ startDate: "2027-03-25", endDate: "2027-03-26", status: "requested" }),
		];

		expect(reason(loans)).toBe("You can remove this listing once its 2 approved loans are over.");
	});

	it("says why even when it cannot find the loan", () => {
		expect(reason([])).toBe("You can remove this listing once its approved loan is over.");
	});
});

describe("tools.standingOf, a removed listing", () => {
	const removed: Listing = { ...listing, isListed: false, canRemove: false, removedBy: "owner" };

	it.each([
		["owner", "By you"],
		["admin", "By an admin"],
	] as const)("says it was removed by the %s", (removedBy, label) => {
		expect(standing([], { ...removed, removedBy }).status).toEqual({ label, tone: "normal" });
	});

	it("has no status when the server does not say who removed it", () => {
		expect(standing([], { ...removed, removedBy: null }).status).toBeNull();
	});

	it("says only what the tool is", () => {
		const returned = loan({ startDate: "2027-03-01", endDate: "2027-03-02", status: "returned" });
		const { specifications, removalBlocker } = standing([returned], removed);

		expect(specifications).toEqual(["Garden", "Condition fair"]);
		expect(removalBlocker).toBeNull();
	});
});

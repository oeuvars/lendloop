import { describe, expect, it } from "vitest";
import { loanDates } from "@/lib/dates";
import type { Id } from "../../../convex/_generated/dataModel";
import type { AdminLoan, Lender, LoanStatus } from "../../../shared/types";
import { ListingReport } from "./index";

/** Noon of Friday 25 December 2026 in the community. */
const dates = loanDates.at(Date.parse("2026-12-25T06:30:00Z"));

const asha: Lender = { firstName: "Asha", lastInitial: "K", isTrustedLender: false };
const ben: Lender = { firstName: "Ben", lastInitial: "T", isTrustedLender: false };
const cleo: Lender = { firstName: "Cleo", lastInitial: "", isTrustedLender: true };

function loan({
	borrower = asha,
	status = "requested",
	startDate,
	endDate,
	daysOverdue = 0,
}: {
	borrower?: Lender;
	status?: LoanStatus;
	startDate: string;
	endDate: string;
	daysOverdue?: number;
}): AdminLoan {
	return {
		loanId: `${borrower.firstName}-${startDate}` as Id<"loans">,
		tool: {
			toolId: "tile-cutter" as Id<"tools">,
			name: "Tile cutter",
			category: "hand-tools",
			condition: "fair",
			isListed: true,
			photo: null,
		},
		startDate,
		endDate,
		status,
		isOverdue: daysOverdue > 0,
		daysOverdue,
		requestedAt: 0,
		decidedAt: null,
		returnedAt: null,
		activity: [],
		lender: { ...cleo, email: "cleo@example.com" },
		borrower: { ...borrower, email: "borrower@example.com" },
	};
}

describe("ListingReport", () => {
	const report = new ListingReport();

	it("names the lender of a row and says the tool is in", () => {
		expect(report.row({ lender: asha, isOnLoan: false })).toEqual({
			line: "Asha K.",
			status: "Available",
			tone: "normal",
		});
	});

	it("marks a Trusted Lender and a tool that is out", () => {
		expect(report.row({ lender: cleo, isOnLoan: true })).toEqual({
			line: "Cleo, Trusted Lender",
			status: "On loan",
			tone: "normal",
		});
	});

	it("lists the facts under the name", () => {
		expect(report.specifications({ category: "hand-tools", condition: "fair", lender: ben })).toEqual([
			"Hand tools",
			"Condition fair",
			"From Ben T.",
		]);
	});

	it.each([
		[0, "No tools"],
		[1, "1 tool"],
		[6, "6 tools"],
	])("counts %i listed tools", (count, words) => {
		expect(report.toolCount(count)).toBe(words);
	});

	describe("situation", () => {
		it.each([
			{
				state: "late",
				open: loan({ status: "approved", startDate: "2026-12-18", endDate: "2026-12-21", daysOverdue: 4 }),
				sentence: "Asha K. is 4 days late.",
			},
			{
				state: "out",
				open: loan({ status: "approved", startDate: "2026-12-24", endDate: "2026-12-28" }),
				sentence: "Asha K. has it until Monday.",
			},
			{
				state: "out from today",
				open: loan({ status: "approved", startDate: "2026-12-25", endDate: "2026-12-26" }),
				sentence: "Asha K. has it until tomorrow.",
			},
			{
				state: "booked",
				open: loan({ status: "approved", startDate: "2026-12-27", endDate: "2026-12-29" }),
				sentence: "Asha K. has it booked for 27 to 29\u00a0December.",
			},
			{
				state: "asked for",
				open: loan({ startDate: "2027-01-09", endDate: "2027-01-10" }),
				sentence: "Asha K. has asked for 9 and 10\u00a0January.",
			},
		])("heads a listing that is $state", ({ open, sentence }) => {
			const situation = report.situation({ isListed: true, openLoans: [open] }, { dates });

			expect(situation.title).toBe(sentence);
			expect(situation.note).toBeUndefined();
			expect(situation.strip?.label).toBe(sentence);
		});

		const openLoans = [
			loan({ status: "approved", startDate: "2026-12-24", endDate: "2026-12-28" }),
			loan({ borrower: ben, startDate: "2027-01-02", endDate: "2027-01-03" }),
			loan({ borrower: cleo, startDate: "2027-01-05", endDate: "2027-01-05" }),
		];

		it("heads with the first loan and says the others under it", () => {
			const situation = report.situation({ isListed: true, openLoans }, { dates });

			expect(situation.title).toBe("Asha K. has it until Monday.");
			expect(situation.note).toBe(
				"Ben T. has asked for 2 and 3\u00a0January. Cleo has asked for 5\u00a0January.",
			);
			expect(situation.strip?.label).toBe(
				"Asha K. has it until Monday. Ben T. has asked for 2 and 3\u00a0January. Cleo has asked for 5\u00a0January.",
			);
		});

		it("says when nothing is open", () => {
			expect(report.situation({ isListed: true, openLoans: [] }, { dates })).toEqual({
				title: "No requests or loans right now.",
				strip: null,
			});
		});

		it("says a listing is removed", () => {
			expect(report.situation({ isListed: false, openLoans: [] }, { dates })).toEqual({
				title: "This listing is removed.",
				note: "Neighbors no longer see it.",
				strip: null,
			});
		});

		it("keeps the loans that are still open under a removed listing", () => {
			const open = loan({ status: "approved", startDate: "2026-12-24", endDate: "2026-12-28" });
			const situation = report.situation({ isListed: false, openLoans: [open] }, { dates });

			expect(situation.title).toBe("This listing is removed.");
			expect(situation.note).toBe("Neighbors no longer see it. Asha K. has it until Monday.");
			expect(situation.strip?.label).toBe("Asha K. has it until Monday.");
		});

		it.each([
			{
				days: "a week that ends the day after one request",
				open: [loan({ startDate: "2027-01-09", endDate: "2027-01-10" })],
				startDate: "2027-01-05",
				dayCount: 7,
			},
			{
				days: "a fortnight for a later loan that ends within it",
				open: [
					loan({ status: "approved", startDate: "2026-12-24", endDate: "2026-12-28" }),
					loan({ borrower: ben, startDate: "2027-01-02", endDate: "2027-01-03" }),
				],
				startDate: "2026-12-22",
				dayCount: 14,
			},
			{
				days: "the first day of the first loan when a later one ends on the fourteenth",
				open: [
					loan({ status: "approved", startDate: "2026-12-27", endDate: "2026-12-28" }),
					loan({ borrower: ben, startDate: "2027-01-08", endDate: "2027-01-09" }),
				],
				startDate: "2026-12-27",
				dayCount: 14,
			},
			{
				days: "a week that leaves out a loan which ends after the fortnight",
				open: [
					loan({ status: "approved", startDate: "2026-12-27", endDate: "2026-12-28" }),
					loan({ borrower: ben, startDate: "2027-01-09", endDate: "2027-01-10" }),
				],
				startDate: "2026-12-23",
				dayCount: 7,
			},
			{
				days: "a late loan up to today",
				open: [loan({ status: "approved", startDate: "2026-12-18", endDate: "2026-12-21", daysOverdue: 4 })],
				startDate: "2026-12-13",
				dayCount: 14,
			},
		])("shows $days", ({ open, startDate, dayCount }) => {
			const { strip } = report.situation({ isListed: true, openLoans: open }, { dates });

			expect(strip).toMatchObject({ startDate, dayCount });
		});

		it("keeps the loan the title names in view when a request starts three weeks later", () => {
			const situation = report.situation(
				{
					isListed: true,
					openLoans: [
						loan({ status: "approved", startDate: "2026-12-24", endDate: "2026-12-28" }),
						loan({ borrower: ben, startDate: "2027-01-18", endDate: "2027-01-19" }),
					],
				},
				{ dates },
			);

			expect(situation).toEqual({
				title: "Asha K. has it until Monday.",
				note: "Ben T. has asked for 18 and 19\u00a0January.",
				strip: {
					label: "Asha K. has it until Monday. Ben T. has asked for 18 and 19\u00a0January.",
					startDate: "2026-12-23",
					dayCount: 7,
				},
			});
		});
	});

	describe("removal", () => {
		const request = { startDate: "2027-01-09", endDate: "2027-01-10" };
		const approved = loan({ status: "approved", startDate: "2026-12-27", endDate: "2026-12-28" });

		it("names nobody when nobody has asked", () => {
			expect(report.removal({ name: "Tile cutter", openLoans: [] })).toEqual({
				title: "Remove this listing",
				explanation: "Neighbors no longer see it. An approved loan stays open until the tool is returned.",
				action: "Remove listing",
				wayOut: "Keep listing",
				question: "Remove Tile cutter?",
				warning: "Neighbors no longer see it, and you cannot undo it.",
				confirmation: "Tile cutter removed.",
			});
		});

		it("says an approved loan stays open, which gets nobody an email", () => {
			const removal = report.removal({ name: "Tile cutter", openLoans: [approved] });

			expect(removal.warning).toBe(
				"Neighbors no longer see it, and you cannot undo it. " +
					"An approved loan stays open until the tool is returned.",
			);
			expect(removal.confirmation).toBe("Tile cutter removed.");
		});

		it("names the one neighbor who gets a no", () => {
			const removal = report.removal({ name: "Tile cutter", openLoans: [loan(request)] });

			expect(removal.explanation).toBe(
				"Neighbors no longer see it, and Asha K. gets a no. " +
					"An approved loan stays open until the tool is returned.",
			);
			expect(removal.warning).toBe(
				"Neighbors no longer see it. Asha K. gets an email saying no, and you cannot undo it.",
			);
			expect(removal.confirmation).toBe("Tile cutter removed. Asha K. gets an email.");
		});

		it("names two neighbors and leaves the borrower of an approved loan out", () => {
			const openLoans = [
				{ ...approved, borrower: { ...cleo, email: "cleo@example.com" } },
				loan(request),
				loan({ ...request, borrower: ben }),
			];
			const removal = report.removal({ name: "Tile cutter", openLoans });

			expect(removal.explanation).toBe(
				"Neighbors no longer see it, and Asha K. and Ben T. get a no. " +
					"An approved loan stays open until the tool is returned.",
			);
			expect(removal.warning).toBe(
				"Neighbors no longer see it. Asha K. and Ben T. get an email saying no, and you cannot undo it. " +
					"An approved loan stays open until the tool is returned.",
			);
			expect(removal.confirmation).toBe("Tile cutter removed. Asha K. and Ben T. get an email.");
		});

		it("counts the neighbors from three on", () => {
			const openLoans = [asha, ben, cleo].map((borrower) => loan({ ...request, borrower }));
			const removal = report.removal({ name: "Tile cutter", openLoans });

			expect(removal.explanation).toBe(
				"Neighbors no longer see it, and 3 neighbors get a no. " +
					"An approved loan stays open until the tool is returned.",
			);
			expect(removal.confirmation).toBe("Tile cutter removed. 3 neighbors get an email.");
		});
	});
});

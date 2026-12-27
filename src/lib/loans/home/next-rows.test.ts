import { describe, expect, it } from "vitest";
import { DayPhrases } from "../day-phrases";
import { LoanPhases } from "../phases";
import { makeDates, makeOwnBorrowedLoan, makeOwnLentLoan, momentOn } from "../test-loans";
import { HomeOrder } from "./home-order";
import { NextRows } from "./next-rows";
import type { OwnLoan } from "./types";

describe("NextRows", () => {
	const phases = new LoanPhases();
	const rows = new NextRows({ phases, phrases: new DayPhrases(), order: new HomeOrder({ phases }) });
	const dates = makeDates();

	const late = { status: "approved", startDate: "2027-01-01", isOverdue: true } as const;
	const booked = { status: "approved" } as const;
	const out = { status: "approved", startDate: "2027-01-06" } as const;
	const healer = { firstName: "Healer", lastInitial: "", email: "healer@anurag.gg" };
	const valkyrie = { firstName: "Valkyrie", lastInitial: "", email: "valkyrie@anurag.gg" };

	/** The visit has seen `seen`, which is what is open unless the test says what was open before. */
	function make(loans: OwnLoan[], seen: OwnLoan[] = loans) {
		const openLoans = new Map(seen.map((own) => [own.loan.loanId, own]));

		return rows.of({ openLoans, closedLoans: new Map(), cardRequestIds: new Map() }, { loans, dates });
	}

	const read = (loans: OwnLoan[], seen?: OwnLoan[]) =>
		make(loans, seen).nextLoans.map(({ date, dayNote, words, lateness, end }) => ({
			date,
			dayNote,
			words,
			lateness,
			end: end?.kind === "remark" ? end.words : (end?.kind ?? null),
		}));

	const row = (date: string, dayNote: string, words: string, end: string | null, lateness: string | null = null) => ({
		date,
		dayNote,
		words,
		lateness,
		end,
	});

	it("words a late loan of either side", () => {
		const loans = [
			makeOwnLentLoan("lent", { ...late, tool: "Jigsaw", endDate: "2027-01-04", daysOverdue: 4, borrower: healer }),
			makeOwnBorrowedLoan("borrowed", {
				...late,
				tool: "Saw",
				endDate: "2027-01-06",
				daysOverdue: 2,
				lender: valkyrie,
			}),
		];

		expect(read(loans)).toEqual([
			row("2027-01-04", "Mon", "Jigsaw, still with Healer", "return", "4 days late"),
			row("2027-01-06", "Wed", "Saw, back to Valkyrie", "email", "2 days late"),
		]);
	});

	it("words a tool that is out, of either side", () => {
		const loans = [
			makeOwnLentLoan("lent", { ...out, tool: "Jigsaw", endDate: "2027-01-09", borrower: healer }),
			makeOwnBorrowedLoan("borrowed", { ...out, tool: "Pressure washer", endDate: "2027-01-10", lender: valkyrie }),
		];

		expect(read(loans)).toEqual([
			row("2027-01-09", "Sat", "Jigsaw, back from Healer", "return"),
			row("2027-01-10", "Sun", "Pressure washer, back to Valkyrie", "email"),
		]);
	});

	it("counts a tool that starts today and lasts longer as still to pick up", () => {
		const loan = makeOwnLentLoan("lent", { ...booked, tool: "Tent", startDate: "2027-01-08", borrower: valkyrie });

		expect(read([loan])).toEqual([row("2027-01-08", "Today", "Tent, out to Valkyrie", "email")]);
	});

	it("counts a loan of one day that is today as out", () => {
		const loan = makeOwnLentLoan("lent", {
			...booked,
			tool: "Tent",
			startDate: "2027-01-08",
			endDate: "2027-01-08",
			borrower: valkyrie,
		});

		expect(read([loan])).toEqual([row("2027-01-08", "Today", "Tent, back from Valkyrie", "return")]);
	});

	it("offers an email for a handover today or tomorrow, and says the rest after that", () => {
		const loans = [
			makeOwnLentLoan("tomorrow", { ...booked, tool: "Tent", startDate: "2027-01-09", borrower: valkyrie }),
			makeOwnBorrowedLoan("later", {
				...booked,
				tool: "Saw",
				startDate: "2027-01-10",
				endDate: "2027-01-13",
				lender: { firstName: "Wizard", lastInitial: "", email: "wizard@anurag.gg" },
			}),
			makeOwnBorrowedLoan("one-day", {
				...booked,
				tool: "Vice",
				startDate: "2027-02-02",
				endDate: "2027-02-02",
				lender: valkyrie,
			}),
		];

		expect(read(loans)).toEqual([
			row("2027-01-09", "Sat", "Tent, out to Valkyrie", "email"),
			row("2027-01-10", "Sun", "Saw, pick up from Wizard", "Until 13\u00a0Jan"),
			row("2027-02-02", "Feb", "Vice, pick up from Valkyrie", "1 day"),
		]);
	});

	it("gives the address and the first name of the other side", () => {
		const loan = makeOwnBorrowedLoan("borrowed", { ...out, lender: valkyrie });

		expect(make([loan]).nextLoans[0].end).toEqual({
			kind: "email",
			address: "valkyrie@anurag.gg",
			firstName: "Valkyrie",
		});
	});

	it("leaves the end empty without an address", () => {
		const loans = [
			makeOwnBorrowedLoan("out", { ...out, tool: "Saw" }),
			makeOwnLentLoan("pickup", { ...booked, tool: "Tent", startDate: "2027-01-09" }),
		];

		expect(read(loans).map(({ end }) => end)).toEqual([null, null]);
	});

	it.each([
		["2027-01-08", "Asked today"],
		["2027-01-07", "Asked yesterday"],
		["2027-01-05", "Asked 3 days ago"],
	])("says when a request of the person, sent on %s, went", (date, words) => {
		const loan = makeOwnBorrowedLoan("asked", {
			tool: "Orbital sander",
			requestedAt: momentOn(date),
			lender: { firstName: "Dragon", lastInitial: "R" },
		});

		expect(read([loan])).toEqual([row("2027-01-10", "Sun", "Orbital sander, once Dragon\u00a0R. says yes", words)]);
	});

	it("gives a request to answer no row", () => {
		expect(make([makeOwnLentLoan("asked")]).nextLoans).toEqual([]);
	});

	describe("with more than six rows", () => {
		const day = (index: number) => `2027-01-1${index}`;
		const lent = (index: number) =>
			makeOwnLentLoan(`lent-${index}`, { ...booked, startDate: day(index), endDate: day(index) });
		const borrowed = (index: number) =>
			makeOwnBorrowedLoan(`borrowed-${index}`, { ...booked, startDate: day(index), endDate: day(index) });
		const nine = [lent(0), lent(1), lent(2), lent(3), lent(4), lent(5), lent(6), borrowed(7), borrowed(8)];

		it("shows six and counts the others by their side", () => {
			const { nextLoans, otherLoanCounts } = make(nine);

			expect(nextLoans.map(({ own }) => own.loan.loanId)).toEqual([
				"lent-0",
				"lent-1",
				"lent-2",
				"lent-3",
				"lent-4",
				"lent-5",
			]);
			expect(otherLoanCounts).toEqual({ lender: 1, borrower: 2 });
		});

		it("counts no closed loan among the others", () => {
			const returned = makeOwnLentLoan("lent-6", { status: "returned", startDate: day(6), endDate: day(6) });
			const now = nine.map((own) => (own.loan.loanId === returned.loan.loanId ? returned : own));

			expect(make(now, nine).otherLoanCounts).toEqual({ lender: 0, borrower: 2 });
		});

		it("has no other loans with six", () => {
			expect(make(nine.slice(0, 6)).otherLoanCounts).toEqual({ lender: 0, borrower: 0 });
		});
	});

	describe("loans closed during the visit", () => {
		const jigsaw = makeOwnLentLoan("jigsaw", {
			...late,
			tool: "Jigsaw",
			endDate: "2027-01-04",
			daysOverdue: 4,
			borrower: healer,
		});
		const saw = makeOwnLentLoan("saw", { ...out, tool: "Saw", endDate: "2027-01-09", borrower: healer });
		const returned = makeOwnLentLoan("jigsaw", {
			tool: "Jigsaw",
			status: "returned",
			startDate: "2027-01-01",
			endDate: "2027-01-04",
			borrower: healer,
		});

		it("keeps a late one in its place, with its words and the status at the end", () => {
			expect(read([saw, returned], [saw, jigsaw])).toEqual([
				row("2027-01-04", "Mon", "Jigsaw, still with Healer", "Returned", "4 days late"),
				row("2027-01-09", "Sat", "Saw, back from Healer", "return"),
			]);
		});

		it("holds the loan as it is now", () => {
			expect(make([returned], [jigsaw]).nextLoans[0].own).toBe(returned);
		});

		it.each([
			["declined", "Declined"],
			["cancelled", "Cancelled"],
			["expired", "Expired"],
		] as const)("says that a request of the person was %s", (status, words) => {
			const asked = makeOwnBorrowedLoan("asked", { tool: "Sander" });
			const now = makeOwnBorrowedLoan("asked", { tool: "Sander", status });

			expect(read([now], [asked])).toEqual([row("2027-01-10", "Sun", "Sander, once Ada\u00a0N. says yes", words)]);
		});

		it("gives no row to a request to answer that was closed", () => {
			const asked = makeOwnLentLoan("asked");
			const declined = makeOwnLentLoan("asked", { status: "declined" });

			expect(make([declined], [asked]).nextLoans).toEqual([]);
		});

		it("gives no row to a loan that was closed before the visit", () => {
			expect(make([returned], []).nextLoans).toEqual([]);
		});

		it("gives no row to a loan that left the list", () => {
			expect(make([], [jigsaw]).nextLoans).toEqual([]);
		});
	});
});

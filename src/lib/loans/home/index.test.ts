import { describe, expect, it } from "vitest";
import type { BorrowedLoan, IncomingLoan } from "../../../../shared/types";
import { DayPhrases } from "../day-phrases";
import { LentLoans } from "../lent";
import { LoanPhases } from "../phases";
import { LoanStrips } from "../strips";
import { makeBorrowedLoan, makeDates, makeIncomingLoan } from "../test-loans";
import { LoanUpdates } from "../updates";
import { HOME_VISITS } from "./constants";
import { LoanHome } from "./index";
import type { HomeDay, HomeVisit } from "./types";

describe("LoanHome", () => {
	const phases = new LoanPhases();
	const phrases = new DayPhrases();
	const lent = new LentLoans({ phases, phrases, strips: new LoanStrips({ phases, phrases }) });
	const home = new LoanHome({ phases, phrases, lent });
	const updates = new LoanUpdates();
	const dates = makeDates();

	/** One render of Home: the visit goes on with the lists, and the day is read from it. */
	function look(
		{ incoming = [], borrowed = [] }: { incoming?: IncomingLoan[]; borrowed?: BorrowedLoan[] },
		before: HomeVisit = HOME_VISITS.UNSEEN,
	) {
		const visit = home.continuedVisit(before, { incoming, borrowed });

		return { visit, day: home.day({ incoming, borrowed, visit, dates }) };
	}

	const cardsOf = (day: HomeDay | null) =>
		day?.cards.map(({ loan, sentence, waitingCount }) => [loan.loanId, sentence, waitingCount]);
	const rowIds = (day: HomeDay | null) => day?.nextLoans.map(({ own }) => own.loan.loanId);

	const unknown = "Ada has not borrowed from you before.";
	const asked = makeIncomingLoan("asked", { startDate: "2027-01-14", endDate: "2027-01-16" });
	const axe = makeIncomingLoan("axe", { tool: "Axe", startDate: "2027-01-15", endDate: "2027-01-16" });
	const jigsaw = makeIncomingLoan("jigsaw", {
		tool: "Jigsaw",
		status: "approved",
		startDate: "2027-01-01",
		endDate: "2027-01-04",
		isOverdue: true,
		daysOverdue: 4,
	});

	it("has no day without a loan that is open", () => {
		expect(look({}).day).toBeNull();
		expect(
			look({
				incoming: [makeIncomingLoan("back", { status: "returned" })],
				borrowed: [makeBorrowedLoan("no", { status: "declined" })],
			}).day,
		).toBeNull();
	});

	it("puts a request on a card and gives it no row", () => {
		expect(look({ incoming: [asked] }).day).toMatchObject({
			headline: "Ada waits for your answer.",
			lateTools: null,
			cards: [{ loan: asked, waitingCount: 1 }],
			otherRequestCount: 0,
			nextLoans: [],
			otherLoanCounts: { lender: 0, borrower: 0 },
		});
	});

	it("counts the requests for the tools without a card", () => {
		const incoming = ["Adze", "Awl", "Axe", "Bit", "Saw"].map((tool) => makeIncomingLoan(tool, { tool }));
		incoming.push(makeIncomingLoan("saw-again", { tool: "Saw" }));
		const { day } = look({ incoming });

		expect(day?.cards.map(({ tool }) => tool.name)).toEqual(["Adze", "Awl", "Axe", "Bit"]);
		expect(day?.otherRequestCount).toBe(2);
	});

	it("names the late tools only when a card stands above their rows", () => {
		expect(look({ incoming: [jigsaw] }).day).toMatchObject({ headline: "Ada is 4\u00a0days late.", lateTools: null });
		expect(look({ incoming: [jigsaw, asked] }).day?.lateTools?.words).toBe("Jigsaw, due back 4\u00a0January");
	});

	it("keeps the day while something of the visit is left, and drops it with the next visit", () => {
		const first = look({ incoming: [asked] });
		const declined = updates.withDecline({ loans: [asked], loanId: asked.loanId });
		const { day } = look({ incoming: declined }, first.visit);

		expect(day?.headline).toBe("Nothing waits for you.");
		expect(cardsOf(day)).toEqual([["asked", "This request was declined.", 0]]);
		expect(look({ incoming: declined }).day).toBeNull();
	});

	it("keeps the row of the only loan once it is returned", () => {
		const first = look({ incoming: [jigsaw] });
		const returned = updates.withReturn({ loans: [jigsaw], loanId: jigsaw.loanId });
		const { day } = look({ incoming: returned }, first.visit);

		expect(day?.headline).toBe("Nothing waits for you.");
		expect(day?.nextLoans).toMatchObject([
			{ lateness: "4 days late", end: { kind: "remark", words: "Returned" } },
		]);
		expect(look({ incoming: returned }).day).toBeNull();
	});

	it.each([
		["before", "2027-01-10", "2027-01-11", ["booked", "asked"]],
		["after", "2027-01-20", "2027-01-21", ["asked", "booked"]],
	])(
		"describes the request it approved when the tool has a booked loan %s it",
		(_, startDate, endDate, rows) => {
			const booked = makeIncomingLoan("booked", { status: "approved", startDate, endDate });
			const first = look({ incoming: [booked, asked] });
			const approved = updates.withApproval({ loans: [booked, asked], loanId: asked.loanId });
			const { day } = look({ incoming: approved }, first.visit);

			expect(cardsOf(day)).toEqual([["asked", "Approved for 14 to 16\u00a0January.", 0]]);
			expect(rowIds(day)).toEqual(rows);
		},
	);

	it("keeps the card and the row of a loan that left the lists as it closed", () => {
		const first = look({ incoming: [asked, jigsaw] });
		// What the list shows while the answers are on their way.
		const answered = updates.withReturn({
			loans: updates.withDecline({ loans: [asked, jigsaw], loanId: asked.loanId }),
			loanId: jigsaw.loanId,
		});
		const sent = look({ incoming: answered }, first.visit);
		// The server's list holds neither of them.
		const { day } = look({}, sent.visit);

		expect(cardsOf(day)).toEqual([[asked.loanId, "This request was declined.", 0]]);
		expect(rowIds(day)).toEqual(rowIds(sent.day));
		expect(day?.nextLoans.map(({ end }) => end)).toEqual([{ kind: "remark", words: "Returned" }]);
	});

	it("says that it declined the request, and leaves a booked loan of the tool as it was", () => {
		const booked = makeIncomingLoan("booked", { status: "approved" });
		const first = look({ incoming: [booked, asked] });
		const declined = updates.withDecline({ loans: [booked, asked], loanId: asked.loanId });
		const { day } = look({ incoming: declined }, first.visit);

		expect(cardsOf(day)).toEqual([["asked", "This request was declined.", 0]]);
		expect(rowIds(day)).toEqual(["booked"]);
		expect(day?.nextLoans[0].own.loan).toBe(booked);
	});

	it("shows a refused approval waiting again, in the same place", () => {
		const incoming = [asked, axe];
		const first = look({ incoming });
		const approved = look(
			{ incoming: updates.withApproval({ loans: incoming, loanId: asked.loanId }) },
			first.visit,
		);
		const { day } = look({ incoming }, approved.visit);

		expect(cardsOf(day)).toEqual([
			["asked", unknown, 1],
			["axe", unknown, 1],
		]);
		expect(day?.nextLoans).toEqual([]);
	});

	it("shows the next request of a tool in the same place when the first is taken back", () => {
		const second = makeIncomingLoan("second", { startDate: "2027-01-18", endDate: "2027-01-19" });
		const first = look({ incoming: [asked, axe, second] });
		const { day } = look({ incoming: [{ ...asked, status: "cancelled" }, axe, second] }, first.visit);

		expect(cardsOf(day)).toEqual([
			["second", unknown, 1],
			["axe", unknown, 1],
		]);
	});

	it("shows a new request on the answered card of its tool", () => {
		const first = look({ incoming: [asked, axe] });
		const declined = updates.withDecline({ loans: [asked, axe], loanId: asked.loanId });
		const answered = look({ incoming: declined }, first.visit);
		const again = makeIncomingLoan("again", { startDate: "2027-01-20", endDate: "2027-01-21" });
		const { day } = look({ incoming: [...declined, again] }, answered.visit);

		expect(cardsOf(day)).toEqual([
			["again", unknown, 1],
			["axe", unknown, 1],
		]);
	});
});

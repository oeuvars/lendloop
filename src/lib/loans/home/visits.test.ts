import { describe, expect, it } from "vitest";
import type { IncomingLoan } from "../../../../shared/types";
import { LoanPhases } from "../phases";
import { makeBorrowedLoan, makeIncomingLoan } from "../test-loans";
import { HOME_VISITS } from "./constants";
import { HomeOrder } from "./home-order";
import type { HomeVisit, OwnLoan } from "./types";
import { HomeVisits } from "./visits";

describe("HomeVisits", () => {
	const phases = new LoanPhases();
	const visits = new HomeVisits({ phases, order: new HomeOrder({ phases }) });
	const makeRequest = (tool: string, startDate: string, id = tool) =>
		makeIncomingLoan(id, { tool, startDate, endDate: startDate });
	const five = [
		makeRequest("Saw", "2027-01-13"),
		makeRequest("Axe", "2027-01-11"),
		makeRequest("Vice", "2027-01-15"),
		makeRequest("Plane", "2027-01-12"),
		makeRequest("Adze", "2027-01-14"),
	];

	function look(incoming: IncomingLoan[], visit: HomeVisit = HOME_VISITS.UNSEEN) {
		const loans: OwnLoan[] = incoming.map((loan) => ({ party: "lender", loan }));

		return visits.continued(visit, { incoming, loans });
	}

	const seenIds = (visit: HomeVisit) => [...visit.openLoans.keys()];
	const cards = (visit: HomeVisit) => [...visit.cardRequestIds];

	it("gives the first four tools a card, in their order", () => {
		const visit = look(five);

		expect(cards(visit)).toEqual([
			["Axe", "Axe"],
			["Plane", "Plane"],
			["Saw", "Saw"],
			["Adze", "Adze"],
		]);
		expect(seenIds(visit)).toEqual(["Saw", "Axe", "Vice", "Plane", "Adze"]);
	});

	it("keeps the open loans of both sides and no closed one", () => {
		const loans: OwnLoan[] = [
			{ party: "lender", loan: makeIncomingLoan("closed", { status: "returned" }) },
			{ party: "lender", loan: makeIncomingLoan("lent", { status: "approved" }) },
			{ party: "borrower", loan: makeBorrowedLoan("borrowed") },
		];
		const visit = visits.continued(HOME_VISITS.UNSEEN, { incoming: [], loans });

		expect(seenIds(visit)).toEqual(["lent", "borrowed"]);
		expect(visit.openLoans.get(loans[2].loan.loanId)).toBe(loans[2]);
	});

	it("is the same object when nothing new was seen", () => {
		const visit = look(five);

		expect(look(five, visit)).toBe(visit);
	});

	it("is the same object for a list with nothing in it", () => {
		expect(look([])).toBe(HOME_VISITS.UNSEEN);
	});

	it("does not move a card for an earlier request that arrives later", () => {
		const visit = look([makeRequest("Saw", "2027-01-13")]);
		const next = look([makeRequest("Saw", "2027-01-13"), makeRequest("Axe", "2027-01-09")], visit);

		expect(cards(next)).toEqual([
			["Saw", "Saw"],
			["Axe", "Axe"],
		]);
	});

	it("notes the request a card shows now, in the place the card had", () => {
		const first = makeRequest("Saw", "2027-01-13");
		const second = makeRequest("Saw", "2027-01-15", "second");
		const axe = makeRequest("Axe", "2027-01-14");
		const visit = look([first, axe, second]);
		const next = look([{ ...first, status: "cancelled" }, axe, second], visit);

		expect(cards(next)).toEqual([
			["Saw", "second"],
			["Axe", "Axe"],
		]);
	});

	it("keeps the request a card showed once none waits, and is the same object after that", () => {
		const asked = makeRequest("Saw", "2027-01-13");
		const declined = { ...asked, status: "declined" as const };
		const visit = look([declined], look([asked]));

		expect(cards(visit)).toEqual([["Saw", "Saw"]]);
		expect(look([declined], visit)).toBe(visit);
	});

	it("adds no fifth card", () => {
		const visit = look(five);
		const next = look([...five, makeRequest("Awl", "2027-01-09")], visit);

		expect([...next.cardRequestIds.keys()]).toEqual(["Axe", "Plane", "Saw", "Adze"]);
		expect(seenIds(next)).toContain("Awl");
	});

	it("keeps a loan as it was when it was last open", () => {
		const asked = makeRequest("Saw", "2027-01-13");
		const approved = { ...asked, status: "approved" as const };
		const visit = look([approved], look([asked]));
		const after = look([{ ...approved, status: "returned" }], visit);

		expect(after.openLoans.get(asked.loanId)?.loan).toBe(approved);
		expect(cards(after)).toEqual([["Saw", "Saw"]]);
	});

	it("notes a loan it saw open as it closed, and is the same object after that", () => {
		const asked = makeRequest("Saw", "2027-01-13");
		const declined = { ...asked, status: "declined" as const };
		const visit = look([declined], look([asked]));

		expect(visit.closedLoans.get(asked.loanId)?.loan).toBe(declined);
		expect(look([declined], visit)).toBe(visit);
	});

	it("notes no closed loan it never saw open", () => {
		const declined = { ...makeRequest("Saw", "2027-01-13"), status: "declined" as const };

		expect(look([declined])).toBe(HOME_VISITS.UNSEEN);
	});

	it("adds a loan that left the lists after it closed, and no loan twice", () => {
		const asked = makeRequest("Saw", "2027-01-13");
		const visit = look([{ ...asked, status: "declined" }], look([asked]));
		const listed: OwnLoan[] = [{ party: "lender", loan: asked }];

		expect(visits.withThoseThatLeft(visit, []).map(({ loan }) => loan.status)).toEqual(["declined"]);
		expect(visits.withThoseThatLeft(visit, listed)).toEqual(listed);
	});
});

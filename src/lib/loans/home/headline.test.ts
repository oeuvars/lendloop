import { describe, expect, it } from "vitest";
import { DayPhrases } from "../day-phrases";
import { LoanPhases } from "../phases";
import { makeDates, makeOwnBorrowedLoan, makeOwnLentLoan } from "../test-loans";
import { HomeHeadline } from "./headline";
import { HomeOrder } from "./home-order";
import type { OwnLoan } from "./types";

describe("HomeHeadline", () => {
	const phases = new LoanPhases();
	const headline = new HomeHeadline({ phases, phrases: new DayPhrases(), order: new HomeOrder({ phases }) });
	const dates = makeDates();
	const sentence = (...loans: OwnLoan[]) => headline.sentence(loans, { dates });

	const late = { status: "approved", startDate: "2027-01-01", endDate: "2027-01-04", isOverdue: true } as const;
	const booked = { status: "approved" } as const;
	const out = { status: "approved", startDate: "2027-01-06" } as const;
	const healer = { firstName: "Healer", lastInitial: "" };
	const valkyrie = { firstName: "Valkyrie", lastInitial: "" };
	const lentLate = (id: string, daysOverdue = 4) =>
		makeOwnLentLoan(id, { ...late, daysOverdue, tool: id, borrower: healer });
	const borrowedLate = (id: string, daysOverdue = 2) =>
		makeOwnBorrowedLoan(id, { ...late, daysOverdue, tool: id });
	const asked = (id: string, borrower: { firstName: string; lastInitial: string } = healer) =>
		makeOwnLentLoan(id, { borrower });
	const askedMany = (count: number) =>
		Array.from({ length: count }, (_, index) => asked(`r${index}`, { firstName: `N${index}`, lastInitial: "" }));

	it("says how late a neighbor is with one tool", () => {
		expect(sentence(lentLate("Jigsaw"))).toBe("Healer is 4\u00a0days late.");
		expect(sentence(lentLate("Jigsaw", 1))).toBe("Healer is 1\u00a0day late.");
	});

	it("counts several late tools of the person", () => {
		expect(sentence(lentLate("Jigsaw"), lentLate("Saw"))).toBe("Two of your tools are late.");
		expect(sentence(...Array.from({ length: 11 }, (_, index) => lentLate(`t${index}`)))).toBe(
			"11 of your tools are late.",
		);
	});

	it("counts a tool once that two loans are late with", () => {
		const loan = (id: string, daysOverdue: number, borrower = healer) =>
			makeOwnLentLoan(id, { ...late, daysOverdue, tool: "Jigsaw", borrower });
		const loans = [loan("second", 1, valkyrie), loan("first", 4)];

		expect(sentence(...loans)).toBe("Healer is 4\u00a0days late.");
		expect(headline.lateTools(loans, { dates })).toEqual({
			words: "Jigsaw, due back 4\u00a0January",
			own: loans[1],
		});
	});

	it("says how late the person is", () => {
		expect(sentence(borrowedLate("Jigsaw"))).toBe("You are 2\u00a0days late.");
		expect(sentence(borrowedLate("Jigsaw"), borrowedLate("Saw"), borrowedLate("Axe"))).toBe(
			"You are late with three tools.",
		);
	});

	it("speaks of a late neighbor before the person's own lateness and before anything else", () => {
		expect(sentence(asked("Drill"), borrowedLate("Saw", 9), lentLate("Jigsaw"))).toBe("Healer is 4\u00a0days late.");
		expect(sentence(asked("Drill"), borrowedLate("Saw"))).toBe("You are 2\u00a0days late.");
	});

	it("names the only neighbor who waits, and counts several", () => {
		expect(sentence(asked("Drill"))).toBe("Healer waits for your answer.");
		expect(sentence(asked("Drill"), asked("Saw", valkyrie))).toBe("Two neighbors wait for your answer.");
		expect(sentence(...askedMany(10))).toBe("Ten neighbors wait for your answer.");
		expect(sentence(...askedMany(11))).toBe("11 neighbors wait for your answer.");
	});

	it("counts requests when two come under one name", () => {
		expect(sentence(asked("Drill"), asked("Saw"))).toBe("Two requests wait for your answer.");
	});

	it("takes two people of one first name and different initials for two neighbors", () => {
		const dragon = (id: string, lastInitial: string) => asked(id, { firstName: "Dragon", lastInitial });

		expect(sentence(dragon("Drill", "R"), dragon("Saw", "K"))).toBe("Two neighbors wait for your answer.");
	});

	it("puts a request to answer before an agreed handover", () => {
		expect(sentence(makeOwnLentLoan("today", { ...out, endDate: "2027-01-08" }), asked("Drill"))).toBe(
			"Healer waits for your answer.",
		);
	});

	it.each([
		["a neighbor picks up", makeOwnLentLoan("a", { ...booked, borrower: valkyrie }), "Valkyrie picks up a tool on Sunday."],
		[
			"a neighbor brings back",
			makeOwnLentLoan("b", { ...out, endDate: "2027-01-09", borrower: healer }),
			"Healer brings a tool back tomorrow.",
		],
		["the person picks up", makeOwnBorrowedLoan("c", booked), "You pick up a tool on Sunday."],
		["the person gives back", makeOwnBorrowedLoan("d", { ...out, endDate: "2027-01-11" }), "You give a tool back on Monday."],
		[
			"a loan starts today",
			makeOwnLentLoan("e", { ...booked, startDate: "2027-01-08", borrower: valkyrie }),
			"Valkyrie picks up a tool today.",
		],
		[
			"a loan of one day is today",
			makeOwnLentLoan("f", { ...booked, startDate: "2027-01-08", endDate: "2027-01-08", borrower: healer }),
			"Healer brings a tool back today.",
		],
		[
			"the day is more than a week ahead",
			makeOwnBorrowedLoan("g", { ...booked, startDate: "2027-01-18", endDate: "2027-01-20" }),
			"You pick up a tool on 18\u00a0January.",
		],
	])("says when %s", (_, loan, words) => {
		expect(sentence(loan)).toBe(words);
	});

	it("speaks of the nearest day, and counts the tools that change hands on it", () => {
		const later = makeOwnLentLoan("later", { ...booked, startDate: "2027-01-12", endDate: "2027-01-13" });
		const first = makeOwnBorrowedLoan("first", booked);
		const second = makeOwnLentLoan("second", { ...out, endDate: "2027-01-10" });

		expect(sentence(later, first)).toBe("You pick up a tool on Sunday.");
		expect(sentence(later, first, second)).toBe("Two tools change hands on Sunday.");
	});

	it("does not count a request as a handover", () => {
		const own = makeOwnBorrowedLoan("asked", { startDate: "2027-01-09" });

		expect(sentence(own, makeOwnBorrowedLoan("booked", booked))).toBe("You pick up a tool on Sunday.");
	});

	it("names whom the person waits for, and counts several answers", () => {
		const wizard = { firstName: "Wizard", lastInitial: "" };
		const own = (id: string) => makeOwnBorrowedLoan(id, { lender: wizard });

		expect(sentence(own("a"))).toBe("You wait for an answer from Wizard.");
		expect(sentence(own("a"), own("b"))).toBe("You wait for two answers.");
	});

	it("says that nothing waits once nothing is open", () => {
		expect(sentence()).toBe("Nothing waits for you.");
	});

	describe("lateTools", () => {
		const lateTools = (...loans: OwnLoan[]) => headline.lateTools(loans, { dates });

		it("is null when nothing is late", () => {
			expect(lateTools(asked("Drill"))).toBeNull();
		});

		it("names one tool with the day it was due", () => {
			const loan = makeOwnLentLoan("jigsaw", { ...late, tool: "Jigsaw", endDate: "2026-12-23", daysOverdue: 16 });

			expect(lateTools(loan)).toEqual({ words: "Jigsaw, due back 23\u00a0December", own: loan });
		});

		it("lists several, the longest late first, and links to it", () => {
			const longest = lentLate("Car ramps", 9);

			expect(lateTools(lentLate("Jigsaw", 4), longest)).toEqual({ words: "Car ramps and Jigsaw", own: longest });
		});

		it("lists three names, and counts what is beyond them", () => {
			const loans = [lentLate("Jigsaw", 9), lentLate("Car ramps", 8), lentLate("Saw", 7), lentLate("Tent", 6)];

			expect(lateTools(...loans.slice(0, 3))?.words).toBe("Jigsaw, Car ramps and Saw");
			expect(lateTools(...loans)?.words).toBe("Jigsaw, Car ramps and 2 more");
		});

		it("means the person's own tools before the ones they are late with", () => {
			const loans = [borrowedLate("Saw", 9), lentLate("Jigsaw", 1)];

			expect(lateTools(...loans)?.words).toBe("Jigsaw, due back 4\u00a0January");
			expect(lateTools(loans[0])?.words).toBe("Saw, due back 4\u00a0January");
		});
	});
});

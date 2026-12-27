import { describe, expect, it } from "vitest";
import { REMINDER_POLICY } from "../../../../shared/constants";
import { DayPhrases } from "../day-phrases";
import { LoanPhases } from "../phases";
import { LoanStrips } from "../strips";
import { makeDates, makeIncomingLoan, makeReminder, momentOn } from "../test-loans";
import { LentLoans } from "./index";

describe("LentLoans", () => {
	const phases = new LoanPhases();
	const phrases = new DayPhrases();
	const lent = new LentLoans({ phases, phrases, strips: new LoanStrips({ phases, phrases }) });
	const dates = makeDates();
	const omar = makeIncomingLoan("omar", {
		timesLent: 9,
		borrower: { firstName: "Omar", lastInitial: "S" },
	});
	const lena = makeIncomingLoan("lena", {
		startDate: "2027-01-11",
		endDate: "2027-01-14",
		borrower: { firstName: "Lena", lastInitial: "M" },
	});

	const open = (loan = omar, loans = [loan]) => lent.openRequests({ loan, loans, dates });

	it("asks for an answer to a single request", () => {
		const { specifications, groups } = open();

		expect(specifications).toEqual(["Hand tools", "Condition good", "Lent 9 times"]);
		expect(groups).toHaveLength(1);
		expect(groups[0]).toMatchObject({
			title: "Omar wants it for 3 days.",
			note: "Omar gets an email with your answer.",
			strip: {
				label: "Omar S. asks for 10 to 12\u00a0January.",
				startDate: "2027-01-09",
				dayCount: 7,
				bars: [{ id: "omar", state: "asks", label: "Omar S." }],
			},
			requests: [{ loan: { loanId: "omar" }, shortName: "Omar", pastLoans: "None" }],
		});
	});

	it.each([
		[0, "Not lent yet"],
		[1, "Lent once"],
		[2, "Lent 2 times"],
	])("says how often a tool lent %i times has gone out", (timesLent, words) => {
		const loan = makeIncomingLoan("one", { timesLent });

		expect(open(loan).specifications[2]).toBe(words);
	});

	it("puts two requests that clash in one group and names the days they share", () => {
		const { groups } = open(omar, [lena, omar]);

		expect(groups).toHaveLength(1);
		expect(groups[0]).toMatchObject({
			title: "Omar and Lena both want 11 and 12\u00a0January.",
			note: "Approving one declines the other, and both get an email.",
			strip: { label: "Omar S. asks for 10 to 12\u00a0January. Lena M. asks for 11 to 14\u00a0January." },
			requests: [{ shortName: "Omar" }, { shortName: "Lena" }],
		});
	});

	it("speaks of some days for three", () => {
		const hal = makeIncomingLoan("hal", {
			startDate: "2027-01-14",
			endDate: "2027-01-15",
			borrower: { firstName: "Hal", lastInitial: "V" },
		});

		expect(open(omar, [hal, lena, omar]).groups[0]).toMatchObject({
			title: "Omar, Lena and Hal want some of the same days.",
			note: "Approving one declines every request that shares its days, and each neighbor gets an email.",
		});
	});

	it("tells two people of one first name apart, also across groups", () => {
		const early = makeIncomingLoan("early", {
			endDate: "2027-01-11",
			borrower: { firstName: "Lena", lastInitial: "K" },
		});
		const later = makeIncomingLoan("later", {
			startDate: "2027-01-14",
			endDate: "2027-01-15",
			borrower: { firstName: "Lena", lastInitial: "R" },
		});

		const { groups } = open(early, [early, later]);

		expect(groups.map(({ title }) => title)).toEqual([
			"Lena K. wants it for 2 days.",
			"Lena R. wants it for 2 days.",
		]);
		expect(groups.map(({ note }) => note)).toEqual([
			"Lena K. gets an email with your answer.",
			"Lena R. gets an email with your answer.",
		]);
	});

	it("draws the agreed loans of the tool beside the requests", () => {
		const booked = makeIncomingLoan("booked", {
			status: "approved",
			startDate: "2027-01-14",
			endDate: "2027-01-15",
		});

		expect(open(omar, [omar, booked]).groups[0].strip.label).toBe(
			"Omar S. asks for 10 to 12\u00a0January. Ada N. has it booked for 14 and 15\u00a0January.",
		);
	});

	it("shows two weeks from the shared days of a group that is longer", () => {
		const long = makeIncomingLoan("long", { endDate: "2027-01-16" });
		const over = makeIncomingLoan("over", { startDate: "2027-01-16", endDate: "2027-01-24" });

		expect(open(long, [long, over]).groups[0].strip).toMatchObject({
			startDate: "2027-01-15",
			dayCount: 14,
		});
	});

	it.each([
		[
			"booked",
			{},
			"Ada picks it up on Sunday.",
			"Marking it returned before then calls the loan off, and Ada gets an email.",
			"Ada N. has it booked for 10 to 12\u00a0January.",
		],
		[
			"out",
			{ startDate: "2027-01-06", endDate: "2027-01-11" },
			"Ada brings it back by Monday.",
			"Marking it returned sends Ada an email.",
			"Ada N. has it for 6 to 11\u00a0January.",
		],
		[
			"late",
			{ startDate: "2027-01-01", endDate: "2027-01-04", isOverdue: true, daysOverdue: 4 },
			"Ada is 4 days late.",
			"Marking it returned stops the reminders, and Ada gets an email.",
			"Ada N. had it for 1 to 4\u00a0January and is 4 days late.",
		],
	])("says what a %s loan waits for", (id, changes, title, note, label) => {
		const loan = makeIncomingLoan(id, { status: "approved", ...changes });

		const summary = lent.summary({ loan, loans: [loan], dates });

		expect(summary).toMatchObject({
			specifications: ["Hand tools", "Condition good"],
			title,
			subtitle: null,
			note,
			strip: { label },
		});
	});

	it("has no reminder to stop once the last one the policy allows went", () => {
		const length = REMINDER_POLICY.MAX_REMINDERS;
		const activity = Array.from({ length }, () => makeReminder("2027-01-05"));
		const loan = makeIncomingLoan("late", {
			status: "approved",
			startDate: "2027-01-01",
			endDate: "2027-01-04",
			isOverdue: true,
			daysOverdue: 4,
			activity,
		});

		const { note } = lent.summary({ loan, loans: [loan], dates });

		expect(note).toBe("Marking it returned sends Ada an email.");
	});

	it.each([
		{
			ending: "a returned loan",
			changes: { status: "returned", startDate: "2027-01-01", returnedAt: momentOn("2027-01-07") },
			title: "Ada returned it yesterday.",
		},
		{
			ending: "a return the server has not dated",
			changes: { status: "returned", startDate: "2027-01-01" },
			title: "Ada returned it today.",
		},
		{
			ending: "a loan returned before its first day",
			changes: { status: "returned", returnedAt: momentOn("2027-01-07") },
			title: "You called this loan off.",
		},
		{ ending: "a declined request", changes: { status: "declined" }, title: "This request was declined." },
		{
			ending: "a cancelled request",
			changes: { status: "cancelled" },
			title: "Ada cancelled this request.",
		},
		{
			ending: "a cancelled loan",
			changes: { status: "cancelled", decidedAt: momentOn("2027-01-07") },
			title: "Ada cancelled this loan.",
		},
		{
			ending: "an expired request",
			changes: { status: "expired" },
			title: "This request expired without an answer.",
		},
	] as const)("says how $ending ended", ({ changes, title }) => {
		const loan = makeIncomingLoan("closed", changes);

		expect(lent.summary({ loan, loans: [loan], dates })).toMatchObject({ title, note: null, strip: null });
	});

	it("writes what it knows of a borrower as a sentence", () => {
		expect(lent.borrowerSentence(omar, { loans: [omar], dates })).toBe("Omar has not borrowed from you before.");
	});

	it.each([
		["approved", null, "Approved for 10 to 12\u00a0January."],
		["returned", null, "Approved for 10 to 12\u00a0January."],
		["declined", momentOn("2027-01-08"), "This request was declined."],
		["expired", null, "This request expired without an answer."],
		["cancelled", null, "Omar cancelled this request."],
		["cancelled", momentOn("2027-01-08"), "Omar cancelled this loan."],
	] as const)("says what became of a %s request, decided at %s", (status, decidedAt, sentence) => {
		expect(lent.outcomeSentence({ ...omar, status, decidedAt }, { dates })).toBe(sentence);
	});

	describe("requestsSentence", () => {
		const makeRequest = (id: string, firstName: string, startDate: string, endDate = startDate, lastInitial = "V") =>
			makeIncomingLoan(id, { startDate, endDate, borrower: { firstName, lastInitial } });
		const sentenceOf = (...loans: ReturnType<typeof makeIncomingLoan>[]) =>
			lent.requestsSentence(loans[0], { loans, dates });

		it("names the days two requests share", () => {
			expect(sentenceOf(omar, lena)).toBe("Omar and Lena both want 11 and 12\u00a0January.");
		});

		it("speaks of some days for three that are linked", () => {
			expect(sentenceOf(omar, lena, makeRequest("hal", "Hal", "2027-01-14", "2027-01-15"))).toBe(
				"Omar, Lena and Hal want some of the same days.",
			);
		});

		it("says that the days differ where no two share one", () => {
			expect(sentenceOf(omar, makeRequest("hal", "Hal", "2027-01-14", "2027-01-15"))).toBe(
				"Omar and Hal want different days.",
			);
		});

		it("takes the first group that shares days when an earlier request stands alone", () => {
			expect(sentenceOf(makeRequest("zed", "Zed", "2027-01-09"), omar, lena)).toBe(
				"Omar and Lena both want 11 and 12\u00a0January.",
			);
		});

		it("tells two people of one first name apart", () => {
			expect(sentenceOf(omar, makeRequest("other", "Omar", "2027-01-14", "2027-01-15", "K"))).toBe(
				"Omar S. and Omar K. want different days.",
			);
		});
	});
});

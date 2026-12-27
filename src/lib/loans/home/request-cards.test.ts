import { describe, expect, it } from "vitest";
import type { Id } from "../../../../convex/_generated/dataModel";
import type { IncomingLoan } from "../../../../shared/types";
import { DayPhrases } from "../day-phrases";
import { LentLoans } from "../lent";
import { LoanPhases } from "../phases";
import { LoanStrips } from "../strips";
import { makeDates, makeIncomingLoan } from "../test-loans";
import { HomeOrder } from "./home-order";
import { RequestCards } from "./request-cards";

describe("RequestCards", () => {
	const phases = new LoanPhases();
	const phrases = new DayPhrases();
	const lent = new LentLoans({ phases, phrases, strips: new LoanStrips({ phases, phrases }) });
	const cards = new RequestCards({ order: new HomeOrder({ phases }), lent });
	const dates = makeDates();

	const omar = makeIncomingLoan("omar", { borrower: { firstName: "Omar", lastInitial: "S" } });
	const lena = makeIncomingLoan("lena", {
		startDate: "2027-01-11",
		endDate: "2027-01-14",
		borrower: { firstName: "Lena", lastInitial: "M" },
	});

	/** The cards of a visit that last showed the loans in `shown`, each for its tool. */
	function read(incoming: IncomingLoan[], shown: IncomingLoan[] = incoming) {
		const cardRequestIds = new Map<Id<"tools">, Id<"loans">>();
		for (const { tool, loanId } of shown) {
			if (!cardRequestIds.has(tool.toolId)) cardRequestIds.set(tool.toolId, loanId);
		}

		return cards.of({ openLoans: new Map(), closedLoans: new Map(), cardRequestIds }, { incoming, dates });
	}

	it("says who asks, for which days, and what the lender knows of them", () => {
		expect(read([omar])).toEqual([
			{
				tool: omar.tool,
				loan: omar,
				facts: ["Omar S.", "10 to 12\u00a0Jan"],
				sentence: "Omar has not borrowed from you before.",
				waitingCount: 1,
			},
		]);
	});

	it("puts several requests for a tool on one card, led by the first by day", () => {
		expect(read([lena, omar])).toEqual([
			{
				tool: omar.tool,
				loan: omar,
				facts: ["2 requests", "10 to 14\u00a0Jan"],
				sentence: "Omar and Lena both want 11 and 12\u00a0January.",
				waitingCount: 2,
			},
		]);
	});

	it("spans to the latest last day, whichever request has it", () => {
		const long = { ...omar, endDate: "2027-01-16" };

		expect(read([long, lena])[0].facts).toEqual(["2 requests", "10 to 16\u00a0Jan"]);
	});

	it("says that the days differ where no two requests share one", () => {
		const later = { ...lena, startDate: "2027-01-14" };

		expect(read([omar, later])[0].sentence).toBe("Omar and Lena want different days.");
	});

	it("follows the order of the visit", () => {
		const saw = makeIncomingLoan("saw", { tool: "Saw", startDate: "2027-01-09" });

		expect(read([omar, saw], [omar, saw]).map(({ tool }) => tool.name)).toEqual(["Drill", "Saw"]);
	});

	it.each([
		["approved", "Approved for 10 to 12\u00a0January."],
		["declined", "This request was declined."],
		["cancelled", "Omar cancelled this request."],
	] as const)("keeps a card for a request that is %s, with what became of it", (status, sentence) => {
		const answered = { ...omar, status };

		expect(read([answered])).toEqual([
			{ tool: omar.tool, loan: answered, facts: ["Omar S.", "10 to 12\u00a0Jan"], sentence, waitingCount: 0 },
		]);
	});

	it("leaves out a card whose request left the list", () => {
		expect(read([], [omar])).toEqual([]);
	});

	describe("next", () => {
		const saw = makeIncomingLoan("saw", { tool: "Saw", startDate: "2027-01-09" });
		const ladder = makeIncomingLoan("ladder", { tool: "Ladder", startDate: "2027-01-12" });
		const all = [omar, saw, ladder];

		/** The name of the tool of the card that comes after that of `after`, with `answered` answered. */
		function nameAfter(after: IncomingLoan, answered: IncomingLoan[] = []) {
			const incoming = all.map((loan) =>
				answered.includes(loan) ? { ...loan, status: "approved" as const } : loan,
			);

			return cards.next(read(incoming, all), { after: after.tool.toolId })?.tool.name ?? null;
		}

		it("is the card that follows", () => {
			expect(nameAfter(omar)).toBe("Saw");
		});

		it("starts again from the first card past the last one", () => {
			expect(nameAfter(ladder)).toBe("Drill");
		});

		it("passes over a card that was answered", () => {
			expect(nameAfter(omar, [saw])).toBe("Ladder");
		});

		it("is never the card of that tool, though its request still waits", () => {
			expect(nameAfter(omar, [saw, ladder])).toBeNull();
		});

		it("is no card once every other one is answered", () => {
			expect(nameAfter(ladder, all)).toBeNull();
		});

		it("is the first that waits for a tool that has no card", () => {
			const jigsaw = makeIncomingLoan("jigsaw", { tool: "Jigsaw" });

			expect(cards.next(read(all), { after: jigsaw.tool.toolId })?.tool.name).toBe("Drill");
		});
	});
});

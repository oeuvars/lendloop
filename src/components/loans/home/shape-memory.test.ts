import { describe, expect, it } from "vitest";
import type { HomeDay } from "@/lib/loans/home/types";
import { HomeShapeMemory } from "./shape-memory";

describe("HomeShapeMemory", () => {
	const memory = new HomeShapeMemory();
	const card = (waitingCount: number) => ({ waitingCount }) as HomeDay["cards"][number];
	const row = (status: string, kind?: string) =>
		({ own: { loan: { status } }, end: kind ? { kind } : null }) as unknown as HomeDay["nextLoans"][number];
	const day = (parts: Partial<HomeDay>): HomeDay => ({
		headline: "",
		lateTools: null,
		cards: [],
		otherRequestCount: 0,
		nextLoans: [],
		otherLoanCounts: { lender: 0, borrower: 0 },
		...parts,
	});

	it("takes the offer for a person with nothing open", () => {
		expect(memory.describe(null)).toEqual({ layout: "offer" });
	});

	it("leaves out what the next visit will not show", () => {
		const shape = memory.describe(
			day({
				cards: [card(1), card(0)],
				otherRequestCount: 2,
				nextLoans: [row("approved", "return"), row("returned", "remark"), row("requested")],
			}),
		);

		expect(shape).toEqual({
			layout: "day",
			cardCount: 1,
			rowButtons: [true, false],
			hasLateLine: false,
			hasMoreRequests: true,
		});
	});

	it("takes the offer once everything shown is answered or closed", () => {
		expect(memory.describe(day({ cards: [card(0)], nextLoans: [row("returned")] }))).toEqual({
			layout: "offer",
		});
	});
});

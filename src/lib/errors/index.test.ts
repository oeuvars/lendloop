import { ConvexError } from "convex/values";
import { describe, expect, it } from "vitest";
import { ERROR } from "../../../shared/constants";
import { ERROR_MESSAGES } from "./constants";
import { errorMessages } from "./index";

describe("errorMessages", () => {
	it("reads every code the server refuses with", () => {
		for (const code of ERROR.CODES) {
			const refusal = new ConvexError({ code });

			expect(errorMessages.codeOf(refusal)).toBe(code);
			expect(errorMessages.describe(refusal)).toBe(ERROR_MESSAGES.BY_CODE[code]);
		}
	});

	it("tells only a borrower to choose different dates", () => {
		const datesTaken = new ConvexError({ code: "DATES_UNAVAILABLE" });
		const limit = new ConvexError({ code: "LIMIT_REACHED" });

		expect(errorMessages.describe(datesTaken)).not.toContain("Choose");
		expect(errorMessages.describeToBorrower(datesTaken)).toContain("Choose different dates");
		expect(errorMessages.describeToBorrower(limit)).toBe(errorMessages.describe(limit));
	});

	it("treats anything else as unknown", () => {
		const others = [
			new Error("offline"),
			new ConvexError("a sentence"),
			new ConvexError({ code: "NOT_A_CODE" }),
			new ConvexError({ reason: "none" }),
			new ConvexError(null),
			{ data: { code: "FORBIDDEN" } },
			undefined,
		];

		for (const other of others) {
			expect(errorMessages.codeOf(other)).toBeNull();
			expect(errorMessages.describe(other)).toBe(ERROR_MESSAGES.OTHER);
		}
	});
});

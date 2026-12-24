import { ConvexError } from "convex/values";
import { ERROR } from "../../../shared/constants";
import type { ErrorCode } from "../../../shared/types";
import { ERROR_MESSAGES } from "./constants";

/** Turns a thrown value into the words shown to a person. */
export class ErrorMessages {
	/** The code of a refusal from the server, or null for anything else. */
	codeOf(error: unknown): ErrorCode | null {
		if (!(error instanceof ConvexError)) return null;

		const payload: unknown = error.data;
		if (typeof payload !== "object" || payload === null || !("code" in payload)) return null;

		return ERROR.CODES.find((code) => code === payload.code) ?? null;
	}

	describe(error: unknown): string {
		const code = this.codeOf(error);

		return code ? ERROR_MESSAGES.BY_CODE[code] : ERROR_MESSAGES.OTHER;
	}

	/** The same, for a person whose request to borrow was refused. */
	describeToBorrower(error: unknown): string {
		return this.codeOf(error) === "DATES_UNAVAILABLE"
			? ERROR_MESSAGES.FOR_BORROWER.DATES_UNAVAILABLE
			: this.describe(error);
	}
}

export const errorMessages = new ErrorMessages();

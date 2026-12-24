import type { DateRange } from "../../../shared/types";

/** Why a tool's page shows a note where the request form would be. */
export type RequestBlocker =
	| { kind: "own-tool" }
	| { kind: "already-requested"; dates: DateRange }
	| { kind: "too-many-requests" };

/** Why the chosen dates cannot be sent. */
export type DateProblem = "missing" | "passed" | "booked";

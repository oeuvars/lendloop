import { describe, expect, it } from "vitest";
import type { Id } from "../../../convex/_generated/dataModel";
import { NOTIFICATION } from "../../../shared/constants";
import type { LoanActivity } from "../../../shared/types";
import { LoanHistory } from "./history";

describe("LoanHistory", () => {
	const history = new LoanHistory();
	const now = Date.parse("2027-01-10T12:00:00Z");
	const day = 24 * 60 * 60 * 1000;

	function entry(id: string, changes: Partial<LoanActivity> = {}): LoanActivity {
		return {
			notificationId: id as Id<"notifications">,
			kind: "loan.approved",
			status: "sent",
			recipient: "borrower",
			createdAt: now - 3 * day,
			sentAt: null,
			...changes,
		};
	}

	it.each([
		["sent", "Approval notice sent 2 days ago"],
		["dead", "Approval notice could not be delivered"],
		["unconfirmed", "Approval notice not confirmed"],
		["failed", "Approval notice has not been sent yet"],
		["queued", "Approval notice is being sent"],
		["dispatched", "Approval notice is being sent"],
		["claimed", "Approval notice is being sent"],
	] as const)("describes a %s message", (status, sentence) => {
		expect(history.describe(entry("one", { status, sentAt: now - 2 * day }), { now })).toBe(sentence);
	});

	it("names every kind of message", () => {
		const sentences = NOTIFICATION.KINDS.map((kind) => history.describe(entry("one", { kind }), { now }));

		expect(sentences).toEqual([
			"Request notice sent 3 days ago",
			"Approval notice sent 3 days ago",
			"Decline notice sent 3 days ago",
			"Cancellation notice sent 3 days ago",
			"Expiry notice sent 3 days ago",
			"Return notice sent 3 days ago",
			"Reminder sent 3 days ago",
		]);
	});

	it("puts the newest first, dating by the send time when there is one", () => {
		const activity = [
			entry("created-first", { createdAt: now - 5 * day, sentAt: now - day }),
			entry("never-sent", { createdAt: now - 2 * day, status: "dead" }),
			entry("oldest", { createdAt: now - 4 * day }),
		];

		const ids = history.lines({ activity, now }).map((line) => line.notificationId);

		expect(ids).toEqual(["created-first", "never-sent", "oldest"]);
		expect(activity[0].notificationId).toBe("created-first");
	});
});

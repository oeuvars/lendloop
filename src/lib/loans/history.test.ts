import { describe, expect, it } from "vitest";
import type { Id } from "../../../convex/_generated/dataModel";
import { NOTIFICATION } from "../../../shared/constants";
import type { LoanActivity } from "../../../shared/types";
import { LoanDates } from "../dates";
import { LoanHistory } from "./history";

describe("LoanHistory", () => {
	const history = new LoanHistory();
	const now = Date.parse("2027-01-10T12:00:00Z");
	const dates = new LoanDates().at(now);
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

	const lineOf = (changes: Partial<LoanActivity>) =>
		history.lines({ activity: [entry("one", changes)], dates })[0];

	it("says when, what became of the message, and both in one sentence", () => {
		expect(lineOf({ kind: "loan.overdue", sentAt: now - day })).toEqual({
			notificationId: "one",
			age: "Yesterday",
			outcome: "Reminder sent",
			sentence: "Reminder sent yesterday",
			isFailed: false,
		});
		expect(lineOf({ kind: "loan.requested", sentAt: now })).toMatchObject({
			age: "Today",
			sentence: "Request notice sent today",
		});
	});

	it.each([
		["dead", "Approval notice could not be delivered"],
		["unconfirmed", "Approval notice not confirmed"],
		["failed", "Approval notice has not been sent yet"],
		["queued", "Approval notice is being sent"],
		["dispatched", "Approval notice is being sent"],
		["claimed", "Approval notice is being sent"],
	] as const)("leaves the age out of the sentence of a %s message", (status, words) => {
		expect(lineOf({ status })).toMatchObject({ age: "3 days ago", outcome: words, sentence: words });
	});

	it("names every kind of message", () => {
		const sentences = NOTIFICATION.KINDS.map((kind) => lineOf({ kind }).sentence);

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

		const ids = history.lines({ activity, dates }).map((line) => line.notificationId);

		expect(ids).toEqual(["created-first", "never-sent", "oldest"]);
		expect(activity[0].notificationId).toBe("created-first");
	});

	it("marks only a message that could not be delivered as failed", () => {
		const activity = NOTIFICATION.STATUSES.map((status) => entry(status, { status }));

		const failed = history.lines({ activity, dates }).filter((line) => line.isFailed);

		expect(failed.map((line) => line.notificationId)).toEqual(["dead"]);
	});
});

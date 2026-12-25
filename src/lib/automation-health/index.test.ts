import { describe, expect, it } from "vitest";
import { LoanDates } from "@/lib/dates";
import type { Id } from "../../../convex/_generated/dataModel";
import { AUTOMATION_HEALTH, NOTIFICATION } from "../../../shared/constants";
import { HEARTBEAT_WARNING } from "./constants";
import { HealthReport } from "./index";

describe("HealthReport", () => {
	const report = new HealthReport();
	const every = NOTIFICATION.STATUSES.map((status) => ({ status, count: 0, isCapped: false }));

	it("groups the states and orders them whatever order they arrive in", () => {
		const groups = report.groups([...every].reverse());

		expect(groups.map(({ title, stages }) => [title, stages.map(({ status }) => status)])).toEqual([
			["On the way", ["queued", "dispatched", "claimed"]],
			["Arrived", ["sent"]],
			["Needs a look", ["failed", "unconfirmed", "dead"]],
		]);
	});

	it("finds every state of a notification in exactly one group", () => {
		const grouped = report.groups(every).flatMap(({ stages }) => stages.map(({ status }) => status));

		expect([...grouped].sort()).toEqual([...NOTIFICATION.STATUSES].sort());
	});

	it("marks the stages of the last group only as trouble", () => {
		const troubled = report
			.groups(every)
			.flatMap(({ stages }) => stages)
			.filter(({ isTrouble }) => isTrouble)
			.map(({ status }) => status);

		expect(troubled).toEqual(["failed", "unconfirmed", "dead"]);
	});

	it("hands a count on as it arrived and leaves out a state that was not counted", () => {
		const [onTheWay, arrived] = report.groups([{ status: "sent", count: 1000, isCapped: true }]);

		expect(onTheWay.stages).toEqual([]);
		expect(arrived.stages).toEqual([
			{ status: "sent", name: "Sent", meaning: "Delivered", count: 1000, isCapped: true, isTrouble: false },
		]);
	});

	it("names a workflow for a person, and by its id when it has no name", () => {
		expect(report.workflowName("overdue-reminders")).toBe("Reminders");
		expect(report.workflowName("weekly-digest")).toBe("weekly-digest");
	});

	const now = Date.parse("2027-01-10T12:00:00Z");
	const limit = AUTOMATION_HEALTH.HEARTBEAT_STALE_AFTER_MS;

	it.each([
		{ at: "2027-01-10T03:30:00Z", sentence: "Last called today, 09:00" },
		{ at: "2027-01-09T03:30:00Z", sentence: "Last called yesterday, 09:00" },
		{ at: "2027-01-02T03:30:00Z", sentence: "Last called 2\u00a0January, 09:00" },
	])("writes the call of $at in the community's time", ({ at, sentence }) => {
		const dates = new LoanDates().at(now);

		expect(report.describeLastCall({ at: Date.parse(at), dates })).toBe(sentence);
	});

	it.each([
		{ situation: "has never called", lastSeenAt: null, warning: HEARTBEAT_WARNING.NEVER },
		{ situation: "called just now", lastSeenAt: now, warning: null },
		{ situation: "has been silent for the whole allowance", lastSeenAt: now - limit, warning: null },
		{ situation: "has been silent for longer", lastSeenAt: now - limit - 1, warning: HEARTBEAT_WARNING.STALE },
	])("judges a workflow that $situation", ({ lastSeenAt, warning }) => {
		expect(report.warningFor({ workflow: "overdue-reminders", lastSeenAt }, { now })).toBe(warning);
	});

	it("says where a failure happened", () => {
		const failure = {
			failureId: "failure" as Id<"automationFailures">,
			workflow: "deliver-notification",
			executionId: "812",
			node: "Claim",
			message: "The server did not answer.",
			occurredAt: now,
		};

		expect(report.describeFailure(failure)).toBe("deliver-notification, node Claim, execution 812");
	});
});

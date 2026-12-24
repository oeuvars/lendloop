import { describe, expect, it } from "vitest";
import { AUTOMATION_HEALTH, NOTIFICATION } from "../../../shared/constants";
import { HEARTBEAT_WARNING } from "./constants";
import { HealthReport } from "./index";

describe("HealthReport", () => {
	const report = new HealthReport();

	it("orders the counts by state whatever order they arrive in", () => {
		const counts = [...NOTIFICATION.STATUSES].reverse().map((status) => ({ status, count: 0, isCapped: false }));

		expect(report.tallies(counts).map(({ status }) => status)).toEqual([...NOTIFICATION.STATUSES]);
	});

	it("says a capped count is more than the number returned", () => {
		const [queued, sent] = report.tallies([
			{ status: "sent", count: 1000, isCapped: true },
			{ status: "queued", count: 3, isCapped: false },
		]);

		expect(queued.amount).toBe("3");
		expect(sent.amount).toBe("more than 1000");
	});

	const now = Date.parse("2027-01-10T12:00:00Z");
	const limit = AUTOMATION_HEALTH.HEARTBEAT_STALE_AFTER_MS;

	it.each([
		{ situation: "has never called", lastSeenAt: null, warning: HEARTBEAT_WARNING.NEVER },
		{ situation: "called just now", lastSeenAt: now, warning: null },
		{ situation: "has been silent for the whole allowance", lastSeenAt: now - limit, warning: null },
		{ situation: "has been silent for longer", lastSeenAt: now - limit - 1, warning: HEARTBEAT_WARNING.STALE },
	])("judges a workflow that $situation", ({ lastSeenAt, warning }) => {
		expect(report.warningFor({ workflow: "overdue-reminders", lastSeenAt }, { now })).toBe(warning);
	});
});

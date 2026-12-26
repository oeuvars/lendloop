import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NotificationStatus } from "../../../shared/types";
import { api, internal } from "../../_generated/api";
import type { Id } from "../../_generated/dataModel";
import { DURATION } from "../../constants";
import type { Member } from "../../testing/types";
import { World } from "../../testing/world.fixture";
import type { ClaimResponse, ReminderDraft } from "./types";

let world: World;
let lender: Member;
let borrower: Member;
let toolId: Id<"tools">;

beforeEach(async () => {
	// 09:00 on 2027-01-04 in Asia/Kolkata, when the daily workflow runs.
	world = await World.make({ now: "2027-01-04T03:30:00Z" });
	lender = await world.join({ firstName: "Lena" });
	borrower = await world.join({ firstName: "Bo" });
	toolId = await world.list(lender);
});

afterEach(() => {
	world.end();
});

/** An approved loan that ended long enough ago to have had several reminders. */
async function overdueLoan(): Promise<Id<"loans">> {
	return world.lend({ toolId, lender, borrower, startsIn: -30, endsIn: -20 });
}

async function fetchDue(): Promise<ReminderDraft[]> {
	return world.t.mutation(internal.automation.overdue, {});
}

async function dueKeys(): Promise<string[]> {
	return (await fetchDue()).map((draft) => draft.key);
}

async function claim(key: string, executionId = "A"): Promise<ClaimResponse> {
	return world.t.mutation(internal.automation.claim, { key, executionId });
}

function todayKey(loanId: Id<"loans">): string {
	return `reminder:${loanId}:${world.day(0)}`;
}

/** A reminder this many days ago in the given state. */
async function reminded({
	loanId,
	daysAgo,
	status,
}: {
	loanId: Id<"loans">;
	daysAgo: number;
	status: NotificationStatus;
}): Promise<void> {
	await world.notify({
		loanId,
		recipientId: borrower.userId,
		kind: "loan.overdue",
		key: `reminder:${loanId}:${world.day(-daysAgo)}`,
		status,
	});
}

/** Moves the clock without running anything scheduled. */
function wait(milliseconds: number): void {
	vi.setSystemTime(Date.now() + milliseconds);
}

const stale = { claimed: false, reason: "stale" };

describe("which loans are due", () => {
	it("starts the day after the end date", async () => {
		const loanId = await world.lend({ toolId, lender, borrower, startsIn: -3, endsIn: 0 });
		await expect(dueKeys()).resolves.toEqual([]);
		await expect(claim(todayKey(loanId))).resolves.toEqual(stale);

		wait(DURATION.DAY_MS);
		await expect(dueKeys()).resolves.toEqual([todayKey(loanId)]);
	});

	it.each(["requested", "declined", "cancelled", "expired", "returned"] as const)(
		"leaves out a %s loan whose dates have passed",
		async (status) => {
			const loanId = await world.lend({
				toolId,
				lender,
				borrower,
				startsIn: -5,
				endsIn: -2,
				status,
			});
			await expect(dueKeys()).resolves.toEqual([]);
			await expect(claim(todayKey(loanId))).resolves.toEqual(stale);
		},
	);

	it("describes the loan to its borrower", async () => {
		const loanId = await world.lend({ toolId, lender, borrower, startsIn: -5, endsIn: -2 });
		await expect(fetchDue()).resolves.toEqual([
			{
				key: todayKey(loanId),
				kind: "loan.overdue",
				occurredAt: expect.any(String),
				recipient: { firstName: "Bo", email: borrower.email },
				tool: { name: "Cordless drill" },
				loan: { startDate: world.day(-5), endDate: world.day(-2), daysOverdue: 2 },
				path: `/requests/${loanId}`,
			},
		]);
	});

	it("records a heartbeat on every fetch", async () => {
		const heartbeats = async () =>
			world.t.run(async (ctx) => ctx.db.query("automationHeartbeats").collect());
		await fetchDue();
		const [first] = await heartbeats();
		wait(DURATION.DAY_MS);
		await fetchDue();
		const after = await heartbeats();
		expect(after).toHaveLength(1);
		expect(after[0].workflow).toBe("overdue-reminders");
		// Compared with the clock, because convex-test runs `first` a millisecond late: it
		// moves on a little for every commit made while the clock stands still.
		expect(after[0].lastSeenAt).toBe(Date.now());
		expect(after[0].lastSeenAt).toBeGreaterThan(first.lastSeenAt);
	});
});

describe("the two day interval", () => {
	it("counts calendar days, so a run a little early on the second day still reminds", async () => {
		const loanId = await overdueLoan();
		const key = todayKey(loanId);
		await claim(key);
		await world.t.mutation(internal.automation.settle, {
			key,
			executionId: "A",
			outcome: "sent",
			channel: "email",
		});

		wait(DURATION.DAY_MS - 10 * DURATION.SECOND_MS);
		await expect(dueKeys()).resolves.toEqual([]);
		await expect(claim(todayKey(loanId), "B")).resolves.toEqual(stale);

		// Ten seconds short of 48 hours after the first send.
		wait(DURATION.DAY_MS);
		await expect(dueKeys()).resolves.toEqual([todayKey(loanId)]);
	});

	it.each(["claimed", "sent", "unconfirmed"] as const)(
		"is held by a %s reminder from yesterday",
		async (status) => {
			const loanId = await overdueLoan();
			await reminded({ loanId, daysAgo: 1, status });
			await expect(dueKeys()).resolves.toEqual([]);
			await expect(claim(todayKey(loanId))).resolves.toEqual(stale);
		},
	);

	it.each(["failed", "dead"] as const)(
		"is not held by a %s reminder from yesterday",
		async (status) => {
			const loanId = await overdueLoan();
			await reminded({ loanId, daysAgo: 1, status });
			await expect(dueKeys()).resolves.toEqual([todayKey(loanId)]);
		},
	);
});

describe("six reminders", () => {
	it.each(["claimed", "sent", "unconfirmed"] as const)(
		"allows the sixth and refuses the seventh when they are %s",
		async (status) => {
			const loanId = await overdueLoan();
			for (const daysAgo of [10, 8, 6, 4, 2]) await reminded({ loanId, daysAgo, status });

			const sixth = todayKey(loanId);
			await expect(dueKeys()).resolves.toEqual([sixth]);
			await expect(claim(sixth)).resolves.toEqual({ claimed: true });

			wait(2 * DURATION.DAY_MS);
			await expect(dueKeys()).resolves.toEqual([]);
			await expect(claim(todayKey(loanId), "B")).resolves.toEqual(stale);
		},
	);

	it("does not count failed reminders", async () => {
		const loanId = await overdueLoan();
		for (const daysAgo of [12, 10, 8, 6, 4, 2]) {
			await reminded({ loanId, daysAgo, status: "failed" });
		}
		await expect(dueKeys()).resolves.toEqual([todayKey(loanId)]);
	});
});

describe("claiming a reminder key", () => {
	it("hands it out once", async () => {
		const loanId = await overdueLoan();
		const key = todayKey(loanId);
		await expect(claim(key, "A")).resolves.toEqual({ claimed: true });
		await expect(claim(key, "B")).resolves.toEqual({ claimed: false, reason: "in-flight" });
		await expect(world.notifications(loanId)).resolves.toMatchObject([
			{
				key,
				kind: "loan.overdue",
				status: "claimed",
				claimedBy: "A",
				attempts: 0,
				recipientId: borrower.userId,
			},
		]);
	});

	it("hands it to one of two runs that ask together", async () => {
		const loanId = await overdueLoan();
		const answers = await Promise.all([
			claim(todayKey(loanId), "A"),
			claim(todayKey(loanId), "B"),
		]);
		expect(answers.filter((answer) => answer.claimed)).toHaveLength(1);
		await expect(world.notifications(loanId)).resolves.toHaveLength(1);
	});

	it("hands a failed one out again the same day", async () => {
		const loanId = await overdueLoan();
		const key = todayKey(loanId);
		await claim(key, "A");
		await world.t.mutation(internal.automation.settle, {
			key,
			executionId: "A",
			outcome: "failed",
			channel: "email",
		});
		await expect(dueKeys()).resolves.toEqual([key]);
		await expect(claim(key, "B")).resolves.toEqual({ claimed: true });
		await expect(world.notifications(loanId)).resolves.toMatchObject([
			{ status: "claimed", claimedBy: "B" },
		]);
	});

	it("refuses a tool returned between the fetch and the claim", async () => {
		const loanId = await overdueLoan();
		const [key] = await dueKeys();
		await lender.client.mutation(api.loans.markReturned, { loanId });
		await expect(claim(key)).resolves.toEqual(stale);
		const rows = await world.notifications(loanId);
		expect(rows.filter((row) => row.kind === "loan.overdue")).toEqual([]);
	});

	it("refuses a returned loan's failed reminder", async () => {
		const loanId = await overdueLoan();
		await reminded({ loanId, daysAgo: 0, status: "failed" });
		await lender.client.mutation(api.loans.markReturned, { loanId });
		await expect(claim(todayKey(loanId))).resolves.toEqual(stale);
	});

	it("refuses yesterday's key", async () => {
		const loanId = await overdueLoan();
		const [yesterday] = await dueKeys();
		wait(DURATION.DAY_MS);
		await expect(claim(yesterday)).resolves.toEqual(stale);
		await expect(world.notifications(loanId)).resolves.toEqual([]);
	});

	it("refuses yesterday's failed reminder", async () => {
		const loanId = await overdueLoan();
		await reminded({ loanId, daysAgo: 1, status: "failed" });
		await expect(claim(`reminder:${loanId}:${world.day(-1)}`)).resolves.toEqual(stale);
	});

	it("refuses keys that are not exactly a reminder for today", async () => {
		const loanId = await overdueLoan();
		const today = world.day(0);
		const keys = [
			`reminder:${loanId}:${world.day(1)}`,
			`reminder:${loanId}:${today}:again`,
			`reminder:${loanId}`,
			`reminder::${today}`,
			`reminder:nothing:${today}`,
			`reminder:${toolId}:${today}`,
			`event:${loanId}`,
			`${loanId}:${today}`,
			"",
		];
		for (const key of keys) {
			await expect(claim(key)).resolves.toEqual(stale);
		}
		await expect(world.notifications(loanId)).resolves.toEqual([]);
	});
});

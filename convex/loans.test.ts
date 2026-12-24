import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LOAN } from "../shared/constants";
import type { LoanStatus } from "../shared/types";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { DURATION } from "./constants";
import type { Member } from "./testing/types";
import { World, expectRefusal } from "./testing/world.fixture";

type Action = "approve" | "decline" | "cancel" | "markReturned";

let world: World;

beforeEach(async () => {
	// 2027-01-04 in the community zone.
	world = await World.make();
});

afterEach(() => {
	world.end();
});

/** A transaction's clock can run a millisecond ahead of the frozen one. */
function justNow(): number {
	return expect.closeTo(Date.now(), -1);
}

/** A lender with one tool, and a neighbor who wants it. */
async function neighbors(): Promise<{ lender: Member; borrower: Member; toolId: Id<"tools"> }> {
	const lender = await world.join({ firstName: "Lena" });
	const borrower = await world.join({ firstName: "Bo" });
	return { lender, borrower, toolId: await world.list(lender) };
}

function act(member: Member, action: Action, loanId: Id<"loans">): Promise<null> {
	return member.client.mutation(api.loans[action], { loanId });
}

/** Requests the tool from `from` to `to` days after today. */
function ask({
	borrower,
	toolId,
	from,
	to,
}: {
	borrower: Member;
	toolId: Id<"tools">;
	from: number;
	to: number;
}): Promise<{ loanId: Id<"loans"> }> {
	return borrower.client.mutation(api.loans.request, {
		toolId,
		startDate: world.day(from),
		endDate: world.day(to),
	});
}

/**
 * What the outbox holds for a loan. No scheduled function has run when a test
 * reads this, so a `queued` row was written by the mutation itself.
 */
async function outbox(loanId: Id<"loans">) {
	const rows = await world.notifications(loanId);
	return rows.map(({ kind, recipientId, status, attempts }) => ({
		kind,
		recipientId,
		status,
		attempts,
	}));
}

function countLoans(): Promise<number> {
	return world.t.run(async (ctx) => (await ctx.db.query("loans").collect()).length);
}

describe("the loan state machine", () => {
	it.each([
		["requested", "approve", "approved"],
		["requested", "decline", "declined"],
		["requested", "cancel", "cancelled"],
		["requested", "markReturned", null],
		["approved", "approve", null],
		["approved", "decline", null],
		["approved", "cancel", "cancelled"],
		["approved", "markReturned", "returned"],
		["declined", "approve", null],
		["declined", "decline", null],
		["declined", "cancel", null],
		["declined", "markReturned", null],
		["cancelled", "approve", null],
		["cancelled", "decline", null],
		["cancelled", "cancel", null],
		["cancelled", "markReturned", null],
		["expired", "approve", null],
		["expired", "decline", null],
		["expired", "cancel", null],
		["expired", "markReturned", null],
		["returned", "approve", null],
		["returned", "decline", null],
		["returned", "cancel", null],
		["returned", "markReturned", null],
	] as const)("from %s, %s leads to %s", async (status, action, next) => {
		const { lender, borrower, toolId } = await neighbors();
		// A future start, so the date rules on approve and cancel stay out of the way.
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: 5,
			endsIn: 7,
			status,
		});
		const before = await world.loan(loanId);
		const actor = action === "cancel" ? borrower : lender;

		if (!next) {
			await expectRefusal(act(actor, action, loanId), "INVALID_TRANSITION");
			expect(await world.loan(loanId)).toEqual(before);
			expect(await outbox(loanId)).toEqual([]);
			return;
		}

		await act(actor, action, loanId);
		const after = await world.loan(loanId);
		expect(after.status).toBe(next);
		if (next === "approved" || next === "declined") expect(after.decidedAt).toEqual(justNow());
		if (next === "returned") expect(after.returnedAt).toEqual(justNow());
		expect(await outbox(loanId)).toEqual([
			{
				kind: `loan.${next}`,
				recipientId: next === "cancelled" ? lender.userId : borrower.userId,
				status: "queued",
				attempts: 0,
			},
		]);
	});

	it.each([
		["declined", "DATES_UNAVAILABLE"],
		["cancelled", "INVALID_TRANSITION"],
		["expired", "INVALID_TRANSITION"],
		["returned", "INVALID_TRANSITION"],
	] as const)("refuses to approve a %s loan whose days are booked, as %s", async (status, code) => {
		const { lender, borrower, toolId } = await neighbors();
		const holder = await world.join({ firstName: "Hal" });
		await world.lend({ toolId, lender, borrower: holder, startsIn: 5, endsIn: 7 });
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: 6,
			endsIn: 8,
			status,
		});

		await expectRefusal(act(lender, "approve", loanId), code);
		expect((await world.loan(loanId)).status).toBe(status);
		expect(await outbox(loanId)).toEqual([]);
	});

	it("starts a request as requested and tells the lender", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const { loanId } = await ask({ borrower, toolId, from: 1, to: 3 });

		expect(await world.loan(loanId)).toMatchObject({
			toolId,
			lenderId: lender.userId,
			borrowerId: borrower.userId,
			startDate: world.day(1),
			endDate: world.day(3),
			status: "requested",
			requestedAt: justNow(),
		});
		expect(await outbox(loanId)).toEqual([
			{ kind: "loan.requested", recipientId: lender.userId, status: "queued", attempts: 0 },
		]);
	});
});

describe("who may act on a loan", () => {
	it.each(LOAN.STATUSES)("tells a stranger nothing about a %s loan", async (status) => {
		const { lender, borrower, toolId } = await neighbors();
		const stranger = await world.join({ firstName: "Sam" });
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: 5,
			endsIn: 7,
			status,
		});

		for (const action of ["approve", "decline", "cancel", "markReturned"] as const) {
			await expectRefusal(act(stranger, action, loanId), "NOT_FOUND");
		}
		expect((await world.loan(loanId)).status).toBe(status);
	});

	it.each([
		["borrower", "approve"],
		["borrower", "decline"],
		["borrower", "markReturned"],
		["lender", "cancel"],
		["admin", "approve"],
		["admin", "decline"],
		["admin", "cancel"],
		["admin", "markReturned"],
	] as const)("forbids the %s to %s, whatever the status", async (who, action) => {
		const { lender, borrower, toolId } = await neighbors();
		const admin = await world.join({ firstName: "Ada", role: "admin" });
		const member = { lender, borrower, admin }[who];
		for (const status of ["requested", "returned"] as const) {
			const loanId = await world.lend({
				toolId,
				lender,
				borrower,
				startsIn: 5,
				endsIn: 7,
				status,
			});
			await expectRefusal(act(member, action, loanId), "FORBIDDEN");
			expect((await world.loan(loanId)).status).toBe(status);
		}
	});

	it("refuses a caller who is not signed in", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: 5,
			endsIn: 7,
			status: "requested",
		});

		await expectRefusal(world.t.mutation(api.loans.approve, { loanId }), "UNAUTHENTICATED");
		await expectRefusal(
			world.t.mutation(api.loans.request, {
				toolId,
				startDate: world.day(1),
				endDate: world.day(2),
			}),
			"UNAUTHENTICATED",
		);
		await expectRefusal(world.t.query(api.loans.mine, {}), "UNAUTHENTICATED");
		await expectRefusal(world.t.query(api.loans.incoming, {}), "UNAUTHENTICATED");
	});

	it("keeps the list of all loans to admins", async () => {
		const { borrower } = await neighbors();
		await expectRefusal(
			borrower.client.query(api.admin.loans, {
				paginationOpts: { numItems: 10, cursor: null },
			}),
			"FORBIDDEN",
		);
	});
});

describe("request rules", () => {
	it("allows 14 days counting both ends and refuses 15", async () => {
		const { borrower, toolId } = await neighbors();
		await expectRefusal(ask({ borrower, toolId, from: 1, to: 15 }), "INVALID_INPUT");
		await ask({ borrower, toolId, from: 1, to: 14 });
		expect(await countLoans()).toBe(1);
	});

	it("allows a start 60 days ahead and refuses 61", async () => {
		const { borrower, toolId } = await neighbors();
		await expectRefusal(ask({ borrower, toolId, from: 61, to: 61 }), "INVALID_INPUT");
		await ask({ borrower, toolId, from: 60, to: 60 });
		expect(await countLoans()).toBe(1);
	});

	it("allows a start today and refuses yesterday", async () => {
		const { borrower, toolId } = await neighbors();
		await expectRefusal(ask({ borrower, toolId, from: -1, to: 2 }), "INVALID_INPUT");
		await ask({ borrower, toolId, from: 0, to: 0 });
		expect(await countLoans()).toBe(1);
	});

	it.each([
		["2027-02-30", "2027-03-03"],
		["2027-02-26", "2027-02-30"],
		["2027-1-08", "2027-01-09"],
		["2027-01-09", "2027-01-08"],
	])("refuses the range %s to %s", async (startDate, endDate) => {
		const { borrower, toolId } = await neighbors();
		await expectRefusal(
			borrower.client.mutation(api.loans.request, { toolId, startDate, endDate }),
			"INVALID_INPUT",
		);
		expect(await countLoans()).toBe(0);
	});

	it("refuses a request for your own tool", async () => {
		const { lender, toolId } = await neighbors();
		await expectRefusal(ask({ borrower: lender, toolId, from: 1, to: 2 }), "FORBIDDEN");
		expect(await countLoans()).toBe(0);
	});

	it("does not find a removed tool or a missing one", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const removed = await world.list(lender, { isListed: false, removedBy: "owner" });
		await world.t.run((ctx) => ctx.db.delete(toolId));

		await expectRefusal(ask({ borrower, toolId: removed, from: 1, to: 2 }), "NOT_FOUND");
		await expectRefusal(ask({ borrower, toolId, from: 1, to: 2 }), "NOT_FOUND");
	});

	it("allows one open request per tool until it is answered or withdrawn", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const { loanId } = await ask({ borrower, toolId, from: 1, to: 2 });
		await expectRefusal(ask({ borrower, toolId, from: 10, to: 11 }), "LIMIT_REACHED");

		await act(lender, "decline", loanId);
		const second = await ask({ borrower, toolId, from: 10, to: 11 });
		await act(borrower, "cancel", second.loanId);
		await ask({ borrower, toolId, from: 10, to: 11 });
		expect(await countLoans()).toBe(3);
	});

	it("allows five open requests in total and refuses the sixth", async () => {
		const { lender, borrower } = await neighbors();
		for (let count = 0; count < 5; count++) {
			await ask({ borrower, toolId: await world.list(lender), from: 1, to: 2 });
		}
		const sixth = await world.list(lender);

		await expectRefusal(ask({ borrower, toolId: sixth, from: 1, to: 2 }), "LIMIT_REACHED");
		expect(await countLoans()).toBe(5);
	});

	it.each([
		["ends on its first day", 3, 5],
		["starts on its last day", 7, 9],
		["sits inside it", 6, 6],
	])("refuses a range that %s when it is approved", async (_, from, to) => {
		const { lender, borrower, toolId } = await neighbors();
		const holder = await world.join({ firstName: "Hal" });
		await world.lend({ toolId, lender, borrower: holder, startsIn: 5, endsIn: 7 });

		await expectRefusal(ask({ borrower, toolId, from, to }), "DATES_UNAVAILABLE");
	});

	it("allows the days next to an approved loan", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const holder = await world.join({ firstName: "Hal" });
		const other = await world.join({ firstName: "Oz" });
		await world.lend({ toolId, lender, borrower: holder, startsIn: 5, endsIn: 7 });

		await ask({ borrower, toolId, from: 3, to: 4 });
		await ask({ borrower: other, toolId, from: 8, to: 9 });
	});

	it("counts an overdue loan as holding the tool up to today", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const holder = await world.join({ firstName: "Hal" });
		await world.lend({ toolId, lender, borrower: holder, startsIn: -10, endsIn: -3 });

		await expectRefusal(ask({ borrower, toolId, from: 0, to: 1 }), "DATES_UNAVAILABLE");
		await ask({ borrower, toolId, from: 1, to: 2 });
	});

	it.each(["requested", "declined", "cancelled", "expired", "returned"] as const)(
		"is not blocked by a %s loan on the same days",
		async (status) => {
			const { lender, borrower, toolId } = await neighbors();
			const other = await world.join({ firstName: "Oz" });
			await world.lend({
				toolId,
				lender,
				borrower: other,
				startsIn: 1,
				endsIn: 3,
				status,
			});

			await ask({ borrower, toolId, from: 1, to: 3 });
		},
	);

	it("limits how fast one user can request", async () => {
		const { borrower, toolId } = await neighbors();
		for (let count = 0; count < 10; count++) {
			const { loanId } = await ask({ borrower, toolId, from: 1, to: 2 });
			await act(borrower, "cancel", loanId);
		}
		await expectRefusal(ask({ borrower, toolId, from: 1, to: 2 }), "LIMIT_REACHED");
		expect(await countLoans()).toBe(10);

		// Twenty an hour is one every three minutes.
		await world.advance(3 * 60 * DURATION.SECOND_MS);
		await ask({ borrower, toolId, from: 1, to: 2 });
	});
});

describe("approval", () => {
	it("declines every overlapping request on the tool and leaves the rest", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const touching = await world.join({ firstName: "Tia" });
		const inside = await world.join({ firstName: "Ivo" });
		const later = await world.join({ firstName: "Lou" });
		const elsewhere = await world.join({ firstName: "Eli" });
		const otherTool = await world.list(lender);
		const approved = await ask({ borrower, toolId, from: 5, to: 8 });
		const sharesLastDay = await ask({ borrower: touching, toolId, from: 8, to: 9 });
		const contained = await ask({ borrower: inside, toolId, from: 6, to: 6 });
		const after = await ask({ borrower: later, toolId, from: 9, to: 10 });
		const sameDays = await ask({ borrower: elsewhere, toolId: otherTool, from: 5, to: 8 });

		await act(lender, "approve", approved.loanId);

		expect((await world.loan(approved.loanId)).status).toBe("approved");
		for (const [loanId, declined] of [
			[sharesLastDay.loanId, touching],
			[contained.loanId, inside],
		] as const) {
			expect(await world.loan(loanId)).toMatchObject({
				status: "declined",
				decidedAt: justNow(),
			});
			expect((await outbox(loanId)).slice(1)).toEqual([
				{ kind: "loan.declined", recipientId: declined.userId, status: "queued", attempts: 0 },
			]);
		}
		for (const loanId of [after.loanId, sameDays.loanId]) {
			expect((await world.loan(loanId)).status).toBe("requested");
			expect(await outbox(loanId)).toHaveLength(1);
		}
	});

	it("refuses dates an approved loan already holds", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const holder = await world.join({ firstName: "Hal" });
		await world.lend({ toolId, lender, borrower: holder, startsIn: 5, endsIn: 7 });
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: 7,
			endsIn: 8,
			status: "requested",
		});

		await expectRefusal(act(lender, "approve", loanId), "DATES_UNAVAILABLE");
		expect((await world.loan(loanId)).status).toBe("requested");
		expect(await outbox(loanId)).toEqual([]);
	});

	it("refuses today while an overdue loan still has the tool", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const holder = await world.join({ firstName: "Hal" });
		await world.lend({ toolId, lender, borrower: holder, startsIn: -10, endsIn: -3 });
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: 0,
			endsIn: 2,
			status: "requested",
		});

		await expectRefusal(act(lender, "approve", loanId), "DATES_UNAVAILABLE");
	});

	it("lets one of two racing approvals through", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const rival = await world.join({ firstName: "Rae" });
		const first = await ask({ borrower, toolId, from: 5, to: 7 });
		const second = await ask({ borrower: rival, toolId, from: 6, to: 9 });

		const results = await Promise.allSettled([
			act(lender, "approve", first.loanId),
			act(lender, "approve", second.loanId),
		]);

		// The winner has declined the loser's request by then. The answer is still
		// that the dates went.
		const losses = results.filter((result) => result.status === "rejected");
		expect(losses).toHaveLength(1);
		expect(losses[0].reason).toHaveProperty("data", { code: "DATES_UNAVAILABLE" });
		const statuses = [
			(await world.loan(first.loanId)).status,
			(await world.loan(second.loanId)).status,
		];
		expect(statuses.sort()).toEqual(["approved", "declined"]);
		const kinds = [
			...(await outbox(first.loanId)),
			...(await outbox(second.loanId)),
		].map((row) => row.kind);
		expect(kinds.sort()).toEqual([
			"loan.approved",
			"loan.declined",
			"loan.requested",
			"loan.requested",
		]);
	});

	it("refuses a request whose start date has passed, before the daily expiry runs", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: -1,
			endsIn: 2,
			status: "requested",
		});

		await expectRefusal(act(lender, "approve", loanId), "INVALID_TRANSITION");
		expect((await world.loan(loanId)).status).toBe("requested");
	});

	it("still approves a request that starts today", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const { loanId } = await ask({ borrower, toolId, from: 0, to: 2 });

		await act(lender, "approve", loanId);
		expect((await world.loan(loanId)).status).toBe("approved");
	});
});

describe("cancelling an approved loan", () => {
	it("is allowed the day before it starts", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const loanId = await world.lend({ toolId, lender, borrower, startsIn: 1, endsIn: 3 });
		expect((await borrower.client.query(api.loans.mine, {}))[0].canCancel).toBe(true);

		await act(borrower, "cancel", loanId);
		expect((await world.loan(loanId)).status).toBe("cancelled");
	});

	it("is refused from the start date on", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const loanId = await world.lend({ toolId, lender, borrower, startsIn: 0, endsIn: 3 });
		expect((await borrower.client.query(api.loans.mine, {}))[0].canCancel).toBe(false);

		await expectRefusal(act(borrower, "cancel", loanId), "INVALID_TRANSITION");
		expect((await world.loan(loanId)).status).toBe("approved");
		expect(await outbox(loanId)).toEqual([]);
	});
});

describe("expiry", () => {
	/** The cron's tick. It expires requests when the community day has changed. */
	function tick(): Promise<null> {
		return world.t.mutation(internal.day.advance, {});
	}

	it.each([
		["one day long", -1],
		["14 days long, the furthest end the index bound must reach", 12],
	])("expires an unanswered request from yesterday that is %s", async (_, endsIn) => {
		const { lender, borrower, toolId } = await neighbors();
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: -1,
			endsIn,
			status: "requested",
		});

		await tick();

		expect((await world.loan(loanId)).status).toBe("expired");
		expect(await outbox(loanId)).toEqual([
			{ kind: "loan.expired", recipientId: borrower.userId, status: "queued", attempts: 0 },
		]);
	});

	it("changes nothing on a second tick the same day", async () => {
		const { lender, borrower, toolId } = await neighbors();
		await tick();
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: -1,
			endsIn: 1,
			status: "requested",
		});

		await tick();

		expect((await world.loan(loanId)).status).toBe("requested");
		expect(await outbox(loanId)).toEqual([]);

		await world.advance(DURATION.DAY_MS);
		await tick();

		expect((await world.loan(loanId)).status).toBe("expired");
	});

	it.each([
		["requested", 0],
		["requested", 3],
		["approved", -5],
		["declined", -5],
		["cancelled", -5],
		["returned", -5],
	] as const)("leaves a %s loan starting %i days from today", async (status, startsIn) => {
		const { lender, borrower, toolId } = await neighbors();
		const loanId = await world.lend({
			toolId,
			lender,
			borrower,
			startsIn,
			endsIn: startsIn + 1,
			status,
		});

		await tick();

		expect((await world.loan(loanId)).status).toBe(status);
		expect(await outbox(loanId)).toEqual([]);
	});
});

describe("loan lists", () => {
	it.each(LOAN.STATUSES)("share addresses on a %s loan only if it is approved", async (status) => {
		const { lender, borrower, toolId } = await neighbors();
		await world.lend({ toolId, lender, borrower, startsIn: 5, endsIn: 7, status });
		const isShared = status === "approved";

		const [mine] = await borrower.client.query(api.loans.mine, {});
		const [incoming] = await lender.client.query(api.loans.incoming, {});

		expect(mine.lender.email).toBe(isShared ? lender.email : null);
		expect(incoming.borrower.email).toBe(isShared ? borrower.email : null);
		expect(JSON.stringify(mine).includes(lender.email)).toBe(isShared);
		expect(JSON.stringify(incoming).includes(borrower.email)).toBe(isShared);
	});

	it("show an admin both addresses", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const admin = await world.join({ firstName: "Ada", role: "admin" });
		await world.lend({
			toolId,
			lender,
			borrower,
			startsIn: 5,
			endsIn: 7,
			status: "declined",
		});

		const { page } = await admin.client.query(api.admin.loans, {
			paginationOpts: { numItems: 10, cursor: null },
		});

		expect(page).toHaveLength(1);
		expect(page[0].lender.email).toBe(lender.email);
		expect(page[0].borrower.email).toBe(borrower.email);
	});

	it("say when the tool is no longer listed, to every viewer", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const admin = await world.join({ firstName: "Ada", role: "admin" });
		await world.lend({ toolId, lender, borrower, startsIn: 5, endsIn: 7 });
		const tools = async () => {
			const [mine] = await borrower.client.query(api.loans.mine, {});
			const [incoming] = await lender.client.query(api.loans.incoming, {});
			const { page } = await admin.client.query(api.admin.loans, {
				paginationOpts: { numItems: 10, cursor: null },
			});
			return [mine.tool, incoming.tool, page[0].tool];
		};
		const tool = { toolId, name: "Cordless drill", category: "power-tools", isListed: true };
		expect(await tools()).toEqual([tool, tool, tool]);

		await admin.client.mutation(api.admin.removeListing, { toolId });

		const removed = { ...tool, isListed: false };
		expect(await tools()).toEqual([removed, removed, removed]);
	});

	it("show each user only their own side", async () => {
		const { lender, borrower, toolId } = await neighbors();
		await ask({ borrower, toolId, from: 1, to: 2 });
		const stranger = await world.join({ firstName: "Sam" });

		expect(await borrower.client.query(api.loans.incoming, {})).toEqual([]);
		expect(await lender.client.query(api.loans.mine, {})).toEqual([]);
		expect(await stranger.client.query(api.loans.mine, {})).toEqual([]);
		expect(await stranger.client.query(api.loans.incoming, {})).toEqual([]);
	});

	it("carry the activity of a loan, oldest first", async () => {
		const { lender, borrower, toolId } = await neighbors();
		const { loanId } = await ask({ borrower, toolId, from: 1, to: 2 });
		await act(lender, "approve", loanId);

		const [mine] = await borrower.client.query(api.loans.mine, {});

		expect(mine.activity.map(({ kind, recipient }) => [kind, recipient])).toEqual([
			["loan.requested", "lender"],
			["loan.approved", "borrower"],
		]);
	});

	it("say how many days a loan is overdue", async () => {
		const { lender, borrower, toolId } = await neighbors();
		await world.lend({ toolId, lender, borrower, startsIn: -5, endsIn: -2 });

		const [mine] = await borrower.client.query(api.loans.mine, {});

		expect(mine).toMatchObject({ status: "approved", isOverdue: true, daysOverdue: 2 });
	});

	it("never hide an open loan behind closed ones, and keep the newest 50 of those", async () => {
		const { lender, borrower, toolId } = await neighbors();
		async function add(status: LoanStatus, count: number): Promise<Id<"loans">[]> {
			const loanIds: Id<"loans">[] = [];
			for (let added = 0; added < count; added++) {
				loanIds.push(
					await world.lend({
						toolId,
						lender,
						borrower,
						startsIn: 5,
						endsIn: 7,
						status,
					}),
				);
			}
			await world.advance(DURATION.SECOND_MS);
			return loanIds;
		}
		const open = [...(await add("requested", 1)), ...(await add("approved", 1))];
		await add("returned", 10);
		const newest = [...(await add("declined", 25)), ...(await add("cancelled", 25))];

		for (const [member, list] of [
			[borrower, api.loans.mine],
			[lender, api.loans.incoming],
		] as const) {
			const loanIds = (await member.client.query(list, {})).map((loan) => loan.loanId);
			expect(loanIds).toHaveLength(52);
			// Open loans lead, the newer of them first.
			expect(loanIds.slice(0, 2)).toEqual([open[1], open[0]]);
			expect(new Set(loanIds.slice(2))).toEqual(new Set(newest));
		}
	});
});

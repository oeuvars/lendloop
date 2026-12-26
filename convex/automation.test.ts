import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SIGNATURE } from "../shared/constants";
import type { NotificationStatus } from "../shared/types";
import { api, internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { DURATION } from "./constants";
import type { ClaimResponse, SettleResult } from "./model/automation/types";
import { TEST_WORLD } from "./testing/constants";
import type { Member } from "./testing/types";
import { World } from "./testing/world.fixture";

let world: World;
let lender: Member;
let borrower: Member;
let loanId: Id<"loans">;

beforeEach(async () => {
	world = await World.make();
	lender = await world.join({ firstName: "Lena" });
	borrower = await world.join({ firstName: "Bo" });
	const toolId = await world.list(lender);
	loanId = await world.lend({ toolId, lender, borrower, startsIn: -5, endsIn: -2 });
});

afterEach(() => {
	world.end();
});

/** The waits after attempts one to four, as the design states them. */
function waits(): number[] {
	return [30, 2 * 60, 10 * 60, 60 * 60].map((seconds) => seconds * DURATION.SECOND_MS);
}

/** A loan event row in the given state. */
async function event(
	fields: Partial<Doc<"notifications">> & { status: NotificationStatus },
): Promise<Doc<"notifications">> {
	return world.notify({ loanId, recipientId: borrower.userId, ...fields });
}

/** A loan event that execution "A" is sending. */
async function held(
	fields: Partial<Doc<"notifications">> = {},
): Promise<Doc<"notifications">> {
	return event({
		status: "claimed",
		attempts: 1,
		claimedBy: "A",
		claimedAt: Date.now(),
		...fields,
	});
}

async function read(notificationId: Id<"notifications">): Promise<Doc<"notifications">> {
	const row = await world.t.run(async (ctx) => ctx.db.get(notificationId));
	if (!row) throw new Error(`No notification ${notificationId}`);
	return row;
}

async function claim(key: string, executionId: string): Promise<ClaimResponse> {
	return world.t.mutation(internal.automation.claim, { key, executionId });
}

async function settle({
	key,
	executionId = "A",
	outcome,
	error,
}: {
	key: string;
	executionId?: string;
	outcome: "sent" | "failed" | "unknown";
	error?: string;
}): Promise<SettleResult> {
	return world.t.mutation(internal.automation.settle, {
		key,
		executionId,
		outcome,
		channel: "email",
		error,
	});
}

async function reportFailure({
	executionId = "A",
	hasReachedSend,
	message = "Workflow failed",
}: {
	executionId?: string;
	hasReachedSend: boolean;
	message?: string;
}): Promise<null> {
	return world.t.mutation(internal.automation.reportFailure, {
		workflow: "deliver-notification",
		executionId,
		node: "Send email",
		message,
		hasReachedSend,
	});
}

async function dispatch(notificationId: Id<"notifications">): Promise<null> {
	return world.t.action(internal.automation.dispatch, { notificationId });
}

/** Runs the cron's sweep and whatever it scheduled. */
async function sweep(): Promise<void> {
	await world.t.mutation(internal.automation.sweep, {});
	await world.advance(0);
}

async function failures(): Promise<Doc<"automationFailures">[]> {
	return world.t.run(async (ctx) => ctx.db.query("automationFailures").collect());
}

/** The keys of every message posted to n8n, in order. */
function postedKeys(): string[] {
	return world.fetch.mock.calls.map(([, init]) => JSON.parse(String(init?.body)).key);
}

function answer(status: number): void {
	world.fetch.mockImplementation(async () => new Response(null, { status }));
}

describe("claim", () => {
	it.each(["queued", "dispatched", "failed"] as const)("hands out a %s row", async (status) => {
		const row = await event({ status, attempts: 1, nextAttemptAt: Date.now() });
		await expect(claim(row.key, "A")).resolves.toEqual({ claimed: true });
		const after = await read(row._id);
		expect(after).toMatchObject({ status: "claimed", claimedBy: "A" });
		expect(after.claimedAt).toBeDefined();
		expect(after.nextAttemptAt).toBeUndefined();
	});

	it.each([
		["claimed", "in-flight"],
		["sent", "sent"],
		["unconfirmed", "unconfirmed"],
		["dead", "dead"],
	] as const)("refuses a %s row as %s and leaves it", async (status, reason) => {
		const row = await event({ status, attempts: 1, claimedBy: "A" });
		await expect(claim(row.key, "B")).resolves.toEqual({ claimed: false, reason });
		await expect(read(row._id)).resolves.toEqual(row);
	});

	it("refuses an event key it has never written as stale", async () => {
		await expect(claim("event:unknown", "A")).resolves.toEqual({
			claimed: false,
			reason: "stale",
		});
		await expect(world.notifications(loanId)).resolves.toEqual([]);
	});
});

describe("result", () => {
	it.each([
		["sent", "sent"],
		["failed", "failed"],
		["unknown", "unconfirmed"],
	] as const)("moves a claimed row on %s to %s", async (outcome, status) => {
		const row = await held();
		await expect(settle({ key: row.key, outcome })).resolves.toBe("settled");
		const after = await read(row._id);
		expect(after).toMatchObject({ status, claimedBy: "A", channel: "email" });
		expect(after.claimedAt).toBeUndefined();
		expect(after.sentAt !== undefined).toBe(outcome === "sent");
		expect(after.nextAttemptAt !== undefined).toBe(outcome === "failed");
	});

	it.each([
		["sent", "sent"],
		["failed", "failed"],
		["unknown", "unconfirmed"],
	] as const)("takes a late %s for an unconfirmed row", async (outcome, status) => {
		const row = await event({ status: "unconfirmed", attempts: 1, claimedBy: "A" });
		await settle({ key: row.key, outcome });
		await expect(read(row._id)).resolves.toMatchObject({ status });
	});

	it.each(["queued", "dispatched", "failed", "sent", "dead"] as const)(
		"changes nothing on a %s row",
		async (status) => {
			const row = await event({ status, attempts: 1, claimedBy: "A" });
			for (const outcome of ["sent", "failed", "unknown"] as const) {
				await expect(settle({ key: row.key, outcome })).resolves.toBe("settled");
			}
			await expect(read(row._id)).resolves.toEqual(row);
		},
	);

	it.each(["claimed", "unconfirmed"] as const)(
		"ignores an execution that does not hold a %s row",
		async (status) => {
			const row = await event({ status, attempts: 1, claimedBy: "A", claimedAt: Date.now() });
			for (const outcome of ["sent", "failed", "unknown"] as const) {
				await settle({ key: row.key, executionId: "B", outcome });
			}
			await expect(read(row._id)).resolves.toEqual(row);
		},
	);

	it("reports an unknown key", async () => {
		await expect(settle({ key: "event:unknown", outcome: "sent" })).resolves.toBe("unknown-key");
	});

	it("gives up on a failed event once its attempts are used up", async () => {
		const row = await held({ attempts: 5 });
		await settle({ key: row.key, outcome: "failed" });
		const after = await read(row._id);
		expect(after.status).toBe("dead");
		expect(after.nextAttemptAt).toBeUndefined();
		await world.advance(DURATION.DAY_MS);
		expect(world.fetch).not.toHaveBeenCalled();
	});

	it("does not let a repeated failed report undo a later claim", async () => {
		const [first] = waits();
		const row = await event({
			status: "dispatched",
			attempts: 1,
			nextAttemptAt: Date.now() + first,
		});
		await expect(claim(row.key, "A")).resolves.toEqual({ claimed: true });
		await settle({ key: row.key, outcome: "failed" });

		await world.advance(first);
		expect(world.fetch).toHaveBeenCalledTimes(1);
		await expect(claim(row.key, "B")).resolves.toEqual({ claimed: true });

		await settle({ key: row.key, executionId: "A", outcome: "failed" });
		await expect(read(row._id)).resolves.toMatchObject({ status: "claimed", claimedBy: "B" });

		await settle({ key: row.key, executionId: "B", outcome: "sent" });
		await world.advance(DURATION.DAY_MS);
		await sweep();
		expect(world.fetch).toHaveBeenCalledTimes(1);
		await expect(read(row._id)).resolves.toMatchObject({ status: "sent", attempts: 2 });
		await expect(claim(row.key, "C")).resolves.toEqual({ claimed: false, reason: "sent" });
	});
});

describe("a claim with no result", () => {
	it("stays claimed at 14:59 and is unconfirmed at 15 minutes", async () => {
		const row = await event({ status: "dispatched", attempts: 1, nextAttemptAt: Date.now() });
		await claim(row.key, "A");
		const { claimedAt } = await read(row._id);
		if (claimedAt === undefined) throw new Error("The claim set no time");
		const limit = 15 * 60 * DURATION.SECOND_MS;

		vi.setSystemTime(claimedAt + limit - DURATION.SECOND_MS);
		await sweep();
		await expect(read(row._id)).resolves.toMatchObject({ status: "claimed" });

		vi.setSystemTime(claimedAt + limit);
		await sweep();
		const after = await read(row._id);
		expect(after.status).toBe("unconfirmed");
		expect(after.claimedAt).toBeUndefined();

		await world.advance(DURATION.DAY_MS);
		await sweep();
		expect(world.fetch).not.toHaveBeenCalled();

		await settle({ key: row.key, outcome: "sent" });
		await expect(read(row._id)).resolves.toMatchObject({ status: "sent" });
	});
});

describe("failure report", () => {
	it("releases a row claimed by a run that never reached the send", async () => {
		const row = await held();
		await reportFailure({ hasReachedSend: false });
		await expect(read(row._id)).resolves.toMatchObject({ status: "failed" });
		await expect(failures()).resolves.toMatchObject([
			{ executionId: "A", node: "Send email", message: "Workflow failed" },
		]);
		await world.advance(waits()[0]);
		expect(postedKeys()).toEqual([row.key]);
	});

	it("never sends again after a run that reached the send", async () => {
		const row = await held();
		await reportFailure({ hasReachedSend: true });
		await expect(read(row._id)).resolves.toMatchObject({ status: "unconfirmed" });
		await world.advance(DURATION.DAY_MS);
		await sweep();
		expect(world.fetch).not.toHaveBeenCalled();
		await expect(claim(row.key, "B")).resolves.toEqual({
			claimed: false,
			reason: "unconfirmed",
		});
	});

	it.each([false, true])(
		"changes nothing more when repeated, reached send %s",
		async (hasReachedSend) => {
			const row = await held();
			await reportFailure({ hasReachedSend });
			const after = await read(row._id);
			await reportFailure({ hasReachedSend });
			await expect(read(row._id)).resolves.toEqual(after);
			await expect(failures()).resolves.toHaveLength(1);
		},
	);

	it.each([false, true])(
		"leaves an unconfirmed row alone, reached send %s",
		async (hasReachedSend) => {
			// A wiped n8n numbers runs from the start again, so "A" may be another run.
			const row = await event({ status: "unconfirmed", attempts: 1, claimedBy: "A" });
			await reportFailure({ hasReachedSend });
			await expect(read(row._id)).resolves.toEqual(row);
			await world.advance(DURATION.DAY_MS);
			await sweep();
			expect(world.fetch).not.toHaveBeenCalled();
			// The late result names the key, so it still settles the row.
			await settle({ key: row.key, outcome: "sent" });
			await expect(read(row._id)).resolves.toMatchObject({ status: "sent" });
		},
	);

	it("leaves a row another run has claimed since", async () => {
		const row = await held({ claimedBy: "B" });
		await reportFailure({ executionId: "A", hasReachedSend: false });
		await expect(read(row._id)).resolves.toEqual(row);
		await expect(failures()).resolves.toHaveLength(1);
	});

	it("never pushes a released reminder", async () => {
		const row = await held({ kind: "loan.overdue", attempts: 0 });
		await reportFailure({ hasReachedSend: false });
		const after = await read(row._id);
		expect(after.status).toBe("failed");
		expect(after.nextAttemptAt).toBeUndefined();
		await world.advance(DURATION.DAY_MS);
		await sweep();
		expect(world.fetch).not.toHaveBeenCalled();
	});

	it("gives up on a released event once its attempts are used up", async () => {
		const row = await held({ attempts: 5 });
		await reportFailure({ hasReachedSend: false });
		await expect(read(row._id)).resolves.toMatchObject({ status: "dead" });
	});
});

describe("dispatch", () => {
	/** The signature n8n would compute, written apart from the Signer. */
	async function hmac(text: string): Promise<string> {
		const encoder = new TextEncoder();
		const key = await crypto.subtle.importKey(
			"raw",
			encoder.encode(TEST_WORLD.ENV.CONVEX_TO_N8N_SECRET),
			{ name: "HMAC", hash: "SHA-256" },
			false,
			["sign"],
		);
		const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(text));
		return `v1=${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
	}

	it("posts the signed message of a new request once, with exactly its fields", async () => {
		const toolId = await world.list(lender, { name: "Hedge trimmer", category: "garden" });
		const requested = await borrower.client.mutation(api.loans.request, {
			toolId,
			startDate: world.day(1),
			endDate: world.day(3),
		});
		await world.advance(0);

		expect(world.fetch).toHaveBeenCalledTimes(1);
		const [url, init] = world.fetch.mock.calls[0];
		const body = String(init?.body);
		expect(url).toBe(TEST_WORLD.ENV.N8N_LOAN_EVENTS_WEBHOOK_URL);
		expect(init?.method).toBe("POST");
		expect(new Headers(init?.headers).get(SIGNATURE.HEADER)).toBe(await hmac(body));

		const [row] = await world.notifications(requested.loanId);
		const message = JSON.parse(body);
		expect(Object.keys(message).sort()).toEqual(
			["key", "kind", "link", "loan", "occurredAt", "recipient", "sentAt", "tool"].sort(),
		);
		expect(message).toEqual({
			key: `event:${row._id}`,
			kind: "loan.requested",
			occurredAt: new Date(row._creationTime).toISOString(),
			sentAt: expect.any(String),
			recipient: { firstName: "Lena", email: lender.email },
			tool: { name: "Hedge trimmer" },
			loan: { startDate: world.day(1), endDate: world.day(3) },
			link: `${TEST_WORLD.ENV.APP_BASE_URL}/incoming/${requested.loanId}`,
		});
		expect(new Date(message.sentAt).toISOString()).toBe(message.sentAt);
		expect(row).toMatchObject({ status: "dispatched", attempts: 1 });
	});

	it.each([
		["loan.requested", "/incoming"],
		["loan.cancelled", "/incoming"],
		["loan.approved", "/requests"],
		["loan.declined", "/requests"],
		["loan.expired", "/requests"],
		["loan.returned", "/requests"],
	] as const)("links a %s message to the loan under %s", async (kind, section) => {
		const row = await event({ kind, status: "queued", nextAttemptAt: Date.now() });
		await dispatch(row._id);
		const [, init] = world.fetch.mock.calls[0];
		expect(JSON.parse(String(init?.body)).link).toBe(
			`${TEST_WORLD.ENV.APP_BASE_URL}${section}/${loanId}`,
		);
	});

	it("waits 30 seconds, 2 minutes, 10 minutes and 1 hour, then is dead after five", async () => {
		answer(503);
		const row = await event({ status: "queued", nextAttemptAt: Date.now() });
		let previous = Date.now();
		await dispatch(row._id);

		for (const [index, wait] of waits().entries()) {
			const { attempts, status, nextAttemptAt } = await read(row._id);
			expect({ attempts, status }).toEqual({ attempts: index + 1, status: "queued" });
			if (nextAttemptAt === undefined) throw new Error("No retry is pending");
			expect(nextAttemptAt - previous).toBeGreaterThanOrEqual(wait);
			expect(nextAttemptAt - previous).toBeLessThan(wait + DURATION.SECOND_MS);
			previous = nextAttemptAt;

			await world.advance(nextAttemptAt - Date.now() - DURATION.SECOND_MS);
			expect(world.fetch).toHaveBeenCalledTimes(index + 1);
			await world.advance(DURATION.SECOND_MS);
			expect(world.fetch).toHaveBeenCalledTimes(index + 2);
		}

		const after = await read(row._id);
		expect(after).toMatchObject({ status: "dead", attempts: 5, lastError: "n8n answered 503" });
		expect(after.nextAttemptAt).toBeUndefined();
		await world.advance(DURATION.DAY_MS);
		await sweep();
		expect(world.fetch).toHaveBeenCalledTimes(5);
	});

	it.each([400, 401, 403, 422])("is dead at once on a %i", async (status) => {
		answer(status);
		const row = await event({ status: "queued", nextAttemptAt: Date.now() });
		await dispatch(row._id);
		const after = await read(row._id);
		expect(after).toMatchObject({ status: "dead", attempts: 1 });
		expect(after.lastError).toBe(`n8n answered ${status}`);
		expect(after.nextAttemptAt).toBeUndefined();
	});

	it.each([404, 408, 425, 429, 500, 503])("tries again after a %i", async (status) => {
		answer(status);
		const row = await event({ status: "queued", nextAttemptAt: Date.now() });
		await dispatch(row._id);
		await expect(read(row._id)).resolves.toMatchObject({
			status: "queued",
			attempts: 1,
			lastError: `n8n answered ${status}`,
		});
		await world.advance(waits()[0]);
		expect(world.fetch).toHaveBeenCalledTimes(2);
	});

	it("records a network error without its text", async () => {
		world.fetch.mockRejectedValue(new TypeError("refused for asha@example.com"));
		const row = await event({ status: "queued", nextAttemptAt: Date.now() });
		await dispatch(row._id);
		await expect(read(row._id)).resolves.toMatchObject({
			status: "queued",
			lastError: "n8n could not be reached",
		});
	});

	it("gives n8n ten seconds to answer", async () => {
		const posted: { signal?: AbortSignal | null } = {};
		world.fetch.mockImplementation(
			(...[, init]) =>
				new Promise((...[, reject]) => {
					posted.signal = init?.signal;
					posted.signal?.addEventListener("abort", () =>
						reject(new DOMException("Aborted", "AbortError")),
					);
				}),
		);
		const row = await event({ status: "queued", nextAttemptAt: Date.now() });
		const posting = dispatch(row._id);
		await vi.waitFor(() => expect(world.fetch).toHaveBeenCalled());

		await vi.advanceTimersByTimeAsync(8 * DURATION.SECOND_MS);
		expect(posted.signal?.aborted).toBe(false);
		await vi.advanceTimersByTimeAsync(2 * DURATION.SECOND_MS);
		await posting;

		await expect(read(row._id)).resolves.toMatchObject({
			status: "queued",
			lastError: "n8n did not answer in time",
		});
	});

	it.each(["N8N_LOAN_EVENTS_WEBHOOK_URL", "CONVEX_TO_N8N_SECRET", "APP_BASE_URL"])(
		"ends dead and names %s when it is missing",
		async (name) => {
			vi.stubEnv(name, undefined);
			const row = await event({ status: "queued", nextAttemptAt: Date.now() });
			await dispatch(row._id);
			for (const wait of waits()) await world.advance(wait);
			const after = await read(row._id);
			expect(after).toMatchObject({ status: "dead", attempts: 5 });
			expect(after.lastError).toContain(name);
			expect(world.fetch).not.toHaveBeenCalled();
		},
	);

	it("posts once when two dispatches are due together", async () => {
		const row = await event({ status: "queued", nextAttemptAt: Date.now() });
		await Promise.all([dispatch(row._id), dispatch(row._id)]);
		expect(world.fetch).toHaveBeenCalledTimes(1);
		await expect(read(row._id)).resolves.toMatchObject({ attempts: 1 });
	});

	it("posts once when the sweep and a scheduled retry both fire", async () => {
		world.fetch.mockImplementationOnce(async () => new Response(null, { status: 503 }));
		const row = await event({ status: "queued", nextAttemptAt: Date.now() });
		await dispatch(row._id);
		const { nextAttemptAt } = await read(row._id);
		if (nextAttemptAt === undefined) throw new Error("No retry is pending");

		// Moves the clock without firing the retry's timer, so the sweep gets there first.
		vi.setSystemTime(nextAttemptAt);
		await sweep();
		expect(world.fetch).toHaveBeenCalledTimes(2);
		await world.advance(waits()[0]);
		expect(world.fetch).toHaveBeenCalledTimes(2);
		await expect(read(row._id)).resolves.toMatchObject({ status: "dispatched", attempts: 2 });
	});

	it("ignores the outcome of an older attempt", async () => {
		const row = await event({ status: "queued", attempts: 2, nextAttemptAt: Date.now() });
		await world.t.mutation(internal.automation.settleDispatch, {
			notificationId: row._id,
			attempt: 1,
			outcome: { status: "rejected", reason: "n8n answered 401" },
		});
		await expect(read(row._id)).resolves.toEqual(row);
	});

	it.each(["claimed", "sent", "unconfirmed", "dead"] as const)(
		"ignores an outcome for a %s row",
		async (status) => {
			const row = await event({ status, attempts: 1 });
			await world.t.mutation(internal.automation.settleDispatch, {
				notificationId: row._id,
				attempt: 1,
				outcome: { status: "rejected", reason: "n8n answered 401" },
			});
			await expect(read(row._id)).resolves.toEqual(row);
		},
	);

	it("leaves a failed row failed when n8n accepts it", async () => {
		const row = await event({ status: "failed", attempts: 1, nextAttemptAt: Date.now() });
		await dispatch(row._id);
		expect(world.fetch).toHaveBeenCalledTimes(1);
		await expect(read(row._id)).resolves.toMatchObject({ status: "failed", attempts: 2 });
	});

	it("does not post a reminder", async () => {
		const row = await event({
			kind: "loan.overdue",
			status: "failed",
			nextAttemptAt: Date.now(),
		});
		await dispatch(row._id);
		expect(world.fetch).not.toHaveBeenCalled();
	});
});

describe("sweep", () => {
	it("pushes due queued, dispatched and failed events and nothing else", async () => {
		const past = Date.now() - DURATION.SECOND_MS;
		const due: string[] = [];
		for (const status of ["queued", "dispatched", "failed"] as const) {
			due.push((await event({ status, attempts: 1, nextAttemptAt: past })).key);
		}
		await event({ status: "queued", nextAttemptAt: Date.now() + DURATION.DAY_MS });
		await event({ status: "failed", attempts: 1 });
		await held();
		for (const status of ["sent", "unconfirmed", "dead"] as const) {
			await event({ status, attempts: 1, nextAttemptAt: past });
		}
		await sweep();
		expect(postedKeys().sort()).toEqual(due.sort());
	});

	it("marks a fifth attempt nobody claimed as dead", async () => {
		const row = await event({ status: "dispatched", attempts: 5, nextAttemptAt: Date.now() });
		await sweep();
		await expect(read(row._id)).resolves.toMatchObject({ status: "dead", attempts: 5 });
		expect(world.fetch).not.toHaveBeenCalled();
	});
});

describe("stored error text", () => {
	const hostile = `550 rejected <asha@example.com>: user=bo@host, mailto:x%40y.org ${"x".repeat(600)}`;

	it("holds no address from a result and is cut to 500 characters", async () => {
		const row = await held();
		await settle({ key: row.key, outcome: "failed", error: hostile });
		const { lastError } = await read(row._id);
		expect(lastError).toContain("[address]");
		expect(lastError).not.toMatch(/@|%40/);
		expect(lastError).toHaveLength(500);
	});

	it("holds no address from a failure report", async () => {
		await reportFailure({ hasReachedSend: false, message: hostile });
		const [{ message }] = await failures();
		expect(message).toContain("[address]");
		expect(message).not.toMatch(/@|%40/);
		expect(message).toHaveLength(500);
	});
});

describe("health", () => {
	it("counts by status, lists failures newest first and shows a silent workflow", async () => {
		const admin = await world.join({ firstName: "Ada", role: "admin" });
		await event({ status: "dead" });
		await event({ status: "dead" });
		await reportFailure({ executionId: "1", hasReachedSend: false });
		await world.advance(DURATION.SECOND_MS);
		await reportFailure({ executionId: "2", hasReachedSend: false });

		const health = await admin.client.query(api.admin.automationHealth, {});

		expect(health.counts).toContainEqual({ status: "dead", count: 2, isCapped: false });
		expect(health.counts).toContainEqual({ status: "sent", count: 0, isCapped: false });
		expect(health.failures.map((failure) => failure.executionId)).toEqual(["2", "1"]);
		expect(health.heartbeats).toEqual([{ workflow: "overdue-reminders", lastSeenAt: null }]);
	});
});

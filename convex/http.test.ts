import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SIGNATURE } from "../shared/constants";
import { Signer } from "../shared/signer";
import type { Id } from "./_generated/dataModel";
import { AUTOMATION_ROUTES, DURATION } from "./constants";
import { TEST_WORLD } from "./testing/constants";
import { World } from "./testing/world.fixture";

let world: World;
let loanId: Id<"loans">;
/** A claimed loan event held by execution "17". */
let claimed: { key: string; notificationId: Id<"notifications"> };

beforeEach(async () => {
	world = await World.make();
	const lender = await world.join({ firstName: "Lena" });
	const borrower = await world.join({ firstName: "Bo" });
	const toolId = await world.list(lender);
	loanId = await world.lend({ toolId, lender, borrower, startsIn: -5, endsIn: -2 });
	const row = await world.notify({
		loanId,
		recipientId: borrower.userId,
		status: "claimed",
		attempts: 1,
		claimedBy: "17",
		claimedAt: Date.now(),
	});
	claimed = { key: row.key, notificationId: row._id };
});

afterEach(() => {
	world.end();
});

/** Everything a route can write, to show that a refused request wrote nothing. */
async function stored(): Promise<unknown> {
	return world.t.run(async (ctx) => ({
		notifications: await ctx.db.query("notifications").collect(),
		failures: await ctx.db.query("automationFailures").collect(),
		heartbeats: await ctx.db.query("automationHeartbeats").collect(),
	}));
}

/** A signature over the given parts, for requests that send something else. */
async function sign({
	method,
	path,
	text,
	at = Date.now(),
}: {
	method: string;
	path: string;
	text: string;
	at?: number;
}): Promise<string> {
	return new Signer().sign({
		message: `${Math.floor(at / DURATION.SECOND_MS)}.${method}.${path}.${text}`,
		secret: TEST_WORLD.ENV.N8N_TO_CONVEX_SECRET,
	});
}

async function expectUnauthorized(response: Response): Promise<void> {
	expect(response.status).toBe(401);
	await expect(response.text()).resolves.toBe("");
}

/** The four routes, each with a request that succeeds. */
function routes(): { name: string; method: "GET" | "POST"; path: string; body: () => unknown }[] {
	return [
		{ name: "overdue", method: "GET", path: AUTOMATION_ROUTES.OVERDUE, body: () => undefined },
		{
			name: "claim",
			method: "POST",
			path: AUTOMATION_ROUTES.CLAIM,
			body: () => ({ key: `reminder:${loanId}:${world.day(0)}`, executionId: "18" }),
		},
		{
			name: "result",
			method: "POST",
			path: AUTOMATION_ROUTES.RESULT,
			body: () => ({ key: claimed.key, executionId: "17", outcome: "sent", channel: "email" }),
		},
		{
			name: "failures",
			method: "POST",
			path: AUTOMATION_ROUTES.FAILURES,
			body: () => ({
				workflow: "deliver-notification",
				executionId: "17",
				node: "Send email",
				message: "Connection closed",
				hasReachedSend: true,
			}),
		},
	];
}

describe.each([0, 1, 2, 3])("route %i: signature", (index) => {
	const route = () => routes()[index];
	const text = () => {
		const body = route().body();
		return body === undefined ? "" : JSON.stringify(body);
	};

	it("accepts a signed request", async () => {
		const { method, path, body } = route();
		const response = await world.request({ method, path, body: body() });
		expect(response.status).toBe(200);
	});

	it("answers 401 to an unsigned request and writes nothing", async () => {
		const { method, path } = route();
		const before = await stored();
		const response = await world.t.fetch(path, {
			method,
			body: method === "GET" ? undefined : text(),
		});
		await expectUnauthorized(response);
		await expect(stored()).resolves.toEqual(before);
	});

	it("answers 401 to a request signed with another secret", async () => {
		const { method, path, body } = route();
		const before = await stored();
		await expectUnauthorized(
			await world.request({ method, path, body: body(), secret: "not-the-secret" }),
		);
		await expect(stored()).resolves.toEqual(before);
	});

	it("answers 401 to a signature made for another path, query or method", async () => {
		const { method, path, body } = route();
		const other = method === "GET" ? "POST" : "GET";
		const forgeries = [
			await sign({ method, path: `${path}x`, text: text() }),
			await sign({ method, path: `${path}?page=2`, text: text() }),
			await sign({ method: other, path, text: text() }),
		];
		const before = await stored();
		for (const signature of forgeries) {
			await expectUnauthorized(
				await world.request({
					method,
					path,
					body: body(),
					headers: { [SIGNATURE.HEADER]: signature },
				}),
			);
		}
		// A query added after signing is as bad as a path changed after signing.
		await expectUnauthorized(
			await world.request({
				method,
				path: `${path}?page=2`,
				body: body(),
				headers: { [SIGNATURE.HEADER]: await sign({ method, path, text: text() }) },
			}),
		);
		await expect(stored()).resolves.toEqual(before);
	});

	it("answers 401 to a time changed after signing", async () => {
		const { method, path, body } = route();
		const seconds = Math.floor(Date.now() / DURATION.SECOND_MS);
		await expectUnauthorized(
			await world.request({
				method,
				path,
				body: body(),
				headers: { [SIGNATURE.TIMESTAMP_HEADER]: String(seconds + 1) },
			}),
		);
	});

	it("answers 401 to a time more than 300 seconds from the clock, either side", async () => {
		const { method, path, body } = route();
		const before = await stored();
		for (const offset of [-301, 301]) {
			const at = Date.now() + offset * DURATION.SECOND_MS;
			await expectUnauthorized(await world.request({ method, path, body: body(), at }));
		}
		await expect(stored()).resolves.toEqual(before);
	});

	it("accepts the previous secret during a rotation", async () => {
		vi.stubEnv("N8N_TO_CONVEX_SECRET_PREVIOUS", "retiring-secret");
		const { method, path, body } = route();
		const response = await world.request({
			method,
			path,
			body: body(),
			secret: "retiring-secret",
		});
		expect(response.status).toBe(200);
	});

	it("verifies nothing when the secret is not set", async () => {
		const { method, path, body } = route();
		vi.stubEnv("N8N_TO_CONVEX_SECRET", "");
		await expectUnauthorized(await world.request({ method, path, body: body() }));
	});
});

describe.each([1, 2, 3])("route %i: body", (index) => {
	const route = () => routes()[index];

	it("answers 401 to a body changed after signing", async () => {
		const { method, path, body } = route();
		const signature = await sign({ method, path, text: JSON.stringify(body()) });
		const before = await stored();
		await expectUnauthorized(
			await world.request({
				method,
				path,
				body: `${JSON.stringify(body())} `,
				headers: { [SIGNATURE.HEADER]: signature },
			}),
		);
		await expect(stored()).resolves.toEqual(before);
	});

	it("answers 400 to a signed body that is not what the route takes", async () => {
		const { method, path, body } = route();
		const valid = body() as Record<string, unknown>; // every route here sends an object
		const malformed = [
			"not json",
			"",
			"null",
			"[]",
			{},
			{ ...valid, surplus: true },
			{ ...valid, executionId: 17 },
			{ ...valid, executionId: "" },
		];
		const before = await stored();
		for (const candidate of malformed) {
			const response = await world.request({ method, path, body: candidate });
			expect(response.status).toBe(400);
			await expect(response.text()).resolves.toBe("");
		}
		await expect(stored()).resolves.toEqual(before);
	});

	it("checks the signature before it reads the body", async () => {
		const { method, path } = route();
		await expectUnauthorized(
			await world.request({ method, path, body: "not json", secret: "not-the-secret" }),
		);
	});
});

describe("GET overdue", () => {
	it("answers with the message shape of each due loan and records the heartbeat", async () => {
		const response = await world.request({ method: "GET", path: AUTOMATION_ROUTES.OVERDUE });
		const { asOf, loans } = await response.json();
		expect(new Date(asOf).toISOString()).toBe(asOf);
		expect(loans).toHaveLength(1);
		expect(Object.keys(loans[0]).sort()).toEqual(
			["key", "kind", "link", "loan", "occurredAt", "recipient", "sentAt", "tool"].sort(),
		);
		expect(loans[0]).toMatchObject({
			key: `reminder:${loanId}:${world.day(0)}`,
			kind: "loan.overdue",
			tool: { name: "Cordless drill" },
			loan: { startDate: world.day(-5), endDate: world.day(-2), daysOverdue: 2 },
			link: `${TEST_WORLD.ENV.APP_BASE_URL}/requests/${loanId}`,
		});
		const heartbeats = await world.t.run(async (ctx) =>
			ctx.db.query("automationHeartbeats").collect(),
		);
		expect(heartbeats).toMatchObject([{ workflow: "overdue-reminders" }]);
	});

	it("signs the query with the path", async () => {
		const response = await world.request({
			method: "GET",
			path: `${AUTOMATION_ROUTES.OVERDUE}?run=1`,
		});
		expect(response.status).toBe(200);
	});

	it("answers 500 and records no heartbeat when links cannot be built", async () => {
		vi.stubEnv("APP_BASE_URL", "");
		const response = await world.request({ method: "GET", path: AUTOMATION_ROUTES.OVERDUE });
		expect(response.status).toBe(500);
		const heartbeats = await world.t.run(async (ctx) =>
			ctx.db.query("automationHeartbeats").collect(),
		);
		expect(heartbeats).toEqual([]);
	});
});

describe("repeated calls", () => {
	it("claims a key once", async () => {
		const body = { key: `reminder:${loanId}:${world.day(0)}`, executionId: "18" };
		const request = { method: "POST", path: AUTOMATION_ROUTES.CLAIM, body } as const;
		await expect((await world.request(request)).json()).resolves.toEqual({ claimed: true });
		await expect((await world.request(request)).json()).resolves.toEqual({
			claimed: false,
			reason: "in-flight",
		});
		const reminders = (await world.notifications(loanId)).filter(
			(row) => row.kind === "loan.overdue",
		);
		expect(reminders).toHaveLength(1);
	});

	it("changes nothing on a second report of a result", async () => {
		const { body } = routes()[2];
		const request = { method: "POST", path: AUTOMATION_ROUTES.RESULT, body: body() } as const;
		expect((await world.request(request)).status).toBe(200);
		const after = await stored();
		await world.advance(DURATION.SECOND_MS);
		expect((await world.request(request)).status).toBe(200);
		await expect(stored()).resolves.toEqual(after);
	});

	it("answers 404 with an empty body to a result for an unknown key", async () => {
		const response = await world.request({
			method: "POST",
			path: AUTOMATION_ROUTES.RESULT,
			body: { key: "event:unknown", executionId: "17", outcome: "sent", channel: "email" },
		});
		expect(response.status).toBe(404);
		await expect(response.text()).resolves.toBe("");
	});

	it("keeps one failure row for each execution", async () => {
		const { body } = routes()[3];
		const request = {
			method: "POST",
			path: AUTOMATION_ROUTES.FAILURES,
			body: body(),
		} as const;
		expect((await world.request(request)).status).toBe(200);
		expect((await world.request(request)).status).toBe(200);
		const failures = await world.t.run(async (ctx) =>
			ctx.db.query("automationFailures").collect(),
		);
		expect(failures).toHaveLength(1);
	});
});

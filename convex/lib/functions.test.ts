import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { api } from "../_generated/api";
import { Tools } from "../model/tools";
import { TEST_WORLD } from "../testing/constants";
import type { Member } from "../testing/types";
import { World } from "../testing/world.fixture";

let world: World;
let owner: Member;
let stranger: Member;
let streams: MockInstance[];

beforeEach(async () => {
	world = await World.make();
	owner = await world.join({ firstName: "Omar" });
	stranger = await world.join({ firstName: "Sam" });
	// Installed after the sign-ins, so only the call under test is heard.
	streams = (["log", "warn", "error"] as const).map((level) =>
		vi.spyOn(console, level).mockImplementation(() => {}),
	);
});

afterEach(() => {
	vi.restoreAllMocks();
	world.end();
});

/** Everything written to the console, one string per call. */
function output(): string[] {
	return streams.flatMap((stream) => stream.mock.calls.map((call) => call.join(" ")));
}

const listing = {
	name: "Secretive name",
	category: "hand-tools",
	condition: "good",
	description: "",
} as const;

describe("log lines", () => {
	it("name the function, the actor and OK for a successful mutation", async () => {
		await owner.client.mutation(api.tools.create, listing);

		expect(output().map((line) => JSON.parse(line))).toEqual([
			{ functionName: "tools:create", actorId: owner.userId, code: "OK" },
		]);
	});

	it("are not written for a successful query", async () => {
		await owner.client.query(api.tools.mine, {});

		expect(output()).toEqual([]);
	});

	it("record a caller who is signed out, with no actor", async () => {
		await expect(world.t.mutation(api.tools.create, listing)).rejects.toThrow();

		expect(output().map((line) => JSON.parse(line))).toEqual([
			{ functionName: "tools:create", actorId: null, code: "UNAUTHENTICATED" },
		]);
	});

	it("record a refusal made by a wrapper, with the actor", async () => {
		await expect(
			stranger.client.mutation(api.admin.markTrusted, {
				userId: owner.userId,
				isTrustedLender: true,
			}),
		).rejects.toThrow();

		expect(output().map((line) => JSON.parse(line))).toEqual([
			{ functionName: "admin:markTrusted", actorId: stranger.userId, code: "FORBIDDEN" },
		]);
	});

	it("record a refusal made by a domain rule, on a mutation and on a query", async () => {
		const toolId = await world.list(owner);
		const removed = await world.list(owner, { isListed: false, removedBy: "owner" });

		await expect(stranger.client.mutation(api.tools.remove, { toolId })).rejects.toThrow();
		await expect(
			stranger.client.query(api.tools.detail, { toolId: removed }),
		).rejects.toThrow();

		expect(output().map((line) => JSON.parse(line))).toEqual(
			expect.arrayContaining([
				{ functionName: "tools:remove", actorId: stranger.userId, code: "FORBIDDEN" },
				{ functionName: "tools:detail", actorId: stranger.userId, code: "NOT_FOUND" },
			]),
		);
		expect(output()).toHaveLength(2);
	});

	it("say INTERNAL for a crash and keep its message out", async () => {
		vi.spyOn(Tools.prototype, "mine").mockRejectedValue(
			new Error(`boom for ${owner.email}`),
		);

		await expect(owner.client.query(api.tools.mine, {})).rejects.toThrow("boom");

		expect(output().map((line) => JSON.parse(line))).toEqual([
			{ functionName: "tools:mine", actorId: owner.userId, code: "INTERNAL" },
		]);
	});

	it("never carry an address, a token or an argument", async () => {
		const client = world.t.withIdentity({
			tokenIdentifier: `${TEST_WORLD.ISSUER}|new`,
			email: "newcomer@example.com",
			givenName: "Nia",
		});

		await client.mutation(api.users.ensure, {});
		await client.mutation(api.tools.create, listing);
		await expect(
			client.mutation(api.tools.create, { ...listing, name: "  " }),
		).rejects.toThrow();

		const written = output().join("\n");
		expect(output()).toHaveLength(3);
		for (const secret of ["@", TEST_WORLD.ISSUER, "Secretive", "Nia"]) {
			expect(written).not.toContain(secret);
		}
	});
});

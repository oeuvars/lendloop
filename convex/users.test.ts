import type { UserIdentity } from "convex/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api, internal } from "./_generated/api";
import { TEST_WORLD } from "./testing/constants";
import { World, expectRefusal, publicFunctions } from "./testing/world.fixture";

let world: World;

beforeEach(async () => {
	world = await World.make();
});

afterEach(() => {
	world.end();
});

/** The same Clerk user on every call, with whatever claims the test changes. */
function ada(claims: Partial<UserIdentity> = {}) {
	return world.t.withIdentity({
		tokenIdentifier: `${TEST_WORLD.ISSUER}|ada`,
		email: "ada@example.com",
		givenName: "Ada",
		familyName: "Lovelace",
		...claims,
	});
}

async function users() {
	return await world.t.run(async (ctx) => ctx.db.query("users").collect());
}

describe("users.ensure", () => {
	it("creates the row with role user on first sight", async () => {
		const profile = await ada().mutation(api.users.ensure, {});

		expect(profile).toEqual({
			firstName: "Ada",
			lastInitial: "L",
			email: "ada@example.com",
			role: "user",
			isTrustedLender: false,
		});
		expect(await users()).toEqual([
			expect.objectContaining({
				tokenIdentifier: `${TEST_WORLD.ISSUER}|ada`,
				role: "user",
				isTrustedLender: false,
			}),
		]);
	});

	it("writes one row however often it runs", async () => {
		await ada().mutation(api.users.ensure, {});
		await ada().mutation(api.users.ensure, {});

		expect(await users()).toHaveLength(1);
	});

	it("refreshes the name and address and leaves an admin's role and badge alone", async () => {
		await ada().mutation(api.users.ensure, {});
		const [created] = await users();
		await world.t.run(async (ctx) => {
			await ctx.db.patch(created._id, { role: "admin", isTrustedLender: true });
		});

		const profile = await ada({
			givenName: "Augusta",
			familyName: "king",
			email: "augusta@example.com",
			role: "user",
		}).mutation(api.users.ensure, {});

		const expected = {
			firstName: "Augusta",
			lastInitial: "K",
			email: "augusta@example.com",
			role: "admin",
			isTrustedLender: true,
		};
		expect(profile).toEqual(expected);
		expect(await users()).toEqual([expect.objectContaining({ ...expected, _id: created._id })]);
	});

	it("takes no role from the identity", async () => {
		const profile = await ada({ role: "admin" }).mutation(api.users.ensure, {});

		expect(profile.role).toBe("user");
	});

	it("trims the name and caps its length", async () => {
		const profile = await ada({
			givenName: `  ${"a".repeat(80)}  `,
			familyName: "  quinn ",
		}).mutation(api.users.ensure, {});

		expect(profile.firstName).toBe("a".repeat(60));
		expect(profile.lastInitial).toBe("Q");
	});

	it("never cuts a character in half", async () => {
		const profile = await ada({
			givenName: `${"a".repeat(59)}\u{1F600}\u{1F600}`,
		}).mutation(api.users.ensure, {});

		expect(profile.firstName).toBe(`${"a".repeat(59)}\u{1F600}`);
	});

	it.each([
		["no address", undefined],
		["a blank address", "   "],
	])("refuses an identity with %s", async (_, email) => {
		await expectRefusal(ada({ email }).mutation(api.users.ensure, {}), "INVALID_INPUT");

		expect(await users()).toEqual([]);
	});

	it.each([
		["missing", undefined],
		["blank", "  "],
	])("never derives %s names from the address or another claim", async (_, name) => {
		const profile = await ada({
			email: "zelda.quinn@example.com",
			givenName: name,
			familyName: name,
			name: "Zelda Quinn",
			nickname: "zelda.quinn",
			preferredUsername: "zelda.quinn",
		}).mutation(api.users.ensure, {});

		expect(profile.firstName).toBe("Neighbor");
		expect(profile.lastInitial).toBe("");
	});

	it("needs an identity", async () => {
		await expectRefusal(world.t.mutation(api.users.ensure, {}), "UNAUTHENTICATED");

		expect(await users()).toEqual([]);
	});
});

describe("users.me", () => {
	it("refuses an identity that has no row yet", async () => {
		await expectRefusal(ada().query(api.users.me, {}), "UNAUTHENTICATED");
		expect(await users()).toEqual([]);
	});

	it("returns the caller's own profile", async () => {
		await world.join({ firstName: "Grace" });
		const owner = await world.join({ firstName: "Omar", isTrustedLender: true });

		expect(await owner.client.query(api.users.me, {})).toEqual({
			firstName: "Omar",
			lastInitial: "T",
			email: owner.email,
			role: "user",
			isTrustedLender: true,
		});
	});
});

describe("users.promote", () => {
	it("makes the one user with that address an admin", async () => {
		const chosen = await world.join({ firstName: "Grace" });
		await world.join({ firstName: "Omar" });

		await world.t.mutation(internal.users.promote, { email: chosen.email });

		expect((await users()).map(({ firstName, role }) => [firstName, role])).toEqual([
			["Grace", "admin"],
			["Omar", "user"],
		]);
	});

	it("fails when nobody has the address", async () => {
		await world.join({ firstName: "Grace" });

		await expect(
			world.t.mutation(internal.users.promote, { email: "nobody@example.com" }),
		).rejects.toThrow("No user has that email address.");
		expect((await users()).map((user) => user.role)).toEqual(["user"]);
	});

	it("changes nothing when two users share the address", async () => {
		const first = await world.join({ firstName: "Grace" });
		const second = await world.join({ firstName: "Omar" });
		await world.t.run(async (ctx) => {
			await ctx.db.patch(second.userId, { email: first.email });
		});

		await expect(
			world.t.mutation(internal.users.promote, { email: first.email }),
		).rejects.toThrow("More than one user");
		expect((await users()).map((user) => user.role)).toEqual(["user", "user"]);
	});
});

describe("roles", () => {
	it("knows every public function that writes", async () => {
		const writers = (await publicFunctions()).filter((found) => found.isMutation);

		// A new public mutation belongs here and in the test below.
		expect(writers.map((found) => found.name)).toEqual([
			"admin:markTrusted",
			"admin:removeListing",
			"loans:approve",
			"loans:cancel",
			"loans:decline",
			"loans:markReturned",
			"loans:request",
			"photos:reserve",
			"tools:create",
			"tools:edit",
			"tools:remove",
			"users:ensure",
		]);
	});

	it("are changed by no public function", async () => {
		const owner = await world.join({ firstName: "Omar" });
		const borrower = await world.join({ firstName: "Bea" });
		const admin = await world.join({ firstName: "Ana", role: "admin" });
		const listing = {
			name: "Tile cutter",
			category: "hand-tools",
			condition: "good",
			description: "",
		} as const;
		const range = { startDate: world.day(1), endDate: world.day(2) };

		await owner.client.mutation(api.users.ensure, {});
		const { toolId } = await owner.client.mutation(api.tools.create, listing);
		await owner.client.mutation(api.tools.edit, { toolId, ...listing });
		world.servePhotos();
		await owner.client.mutation(api.photos.reserve, { toolId });
		const first = await borrower.client.mutation(api.loans.request, { toolId, ...range });
		await owner.client.mutation(api.loans.decline, { loanId: first.loanId });
		const second = await borrower.client.mutation(api.loans.request, { toolId, ...range });
		await borrower.client.mutation(api.loans.cancel, { loanId: second.loanId });
		const third = await borrower.client.mutation(api.loans.request, { toolId, ...range });
		await owner.client.mutation(api.loans.approve, { loanId: third.loanId });
		await owner.client.mutation(api.loans.markReturned, { loanId: third.loanId });
		await owner.client.mutation(api.tools.remove, { toolId });
		const other = await world.list(owner);
		await admin.client.mutation(api.admin.removeListing, { toolId: other });
		await admin.client.mutation(api.admin.markTrusted, {
			userId: owner.userId,
			isTrustedLender: true,
		});

		expect((await users()).map(({ firstName, role }) => [firstName, role])).toEqual([
			["Omar", "user"],
			["Bea", "user"],
			["Ana", "admin"],
		]);
	});

	it("cannot be passed as an argument", async () => {
		const user = await world.join({ firstName: "Omar" });
		const admin = await world.join({ firstName: "Ana", role: "admin" });

		// The types forbid the extra field, so it is cast away to send it anyway.
		await expect(
			user.client.mutation(api.users.ensure, { role: "admin" } as never),
		).rejects.toThrow();
		await expect(
			admin.client.mutation(api.admin.markTrusted, {
				userId: user.userId,
				isTrustedLender: true,
				role: "admin",
			} as never),
		).rejects.toThrow();
		expect((await users()).map((row) => row.role)).toEqual(["user", "admin"]);
	});
});

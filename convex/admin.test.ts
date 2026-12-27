import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ErrorCode, LoanStatus } from "../shared/types";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { TEST_WORLD } from "./testing/constants";
import type { Convex, Member } from "./testing/types";
import { World, expectRefusal, publicFunctions } from "./testing/world.fixture";

let world: World;

beforeEach(async () => {
	world = await World.make();
});

afterEach(() => {
	world.end();
});

type Who = "anonymous" | "unregistered" | "owner" | "borrower" | "stranger" | "admin";

/** The tools and loans a call can act on. */
interface Scene {
	lender: Member;
	toolId: Id<"tools">;
	requested: Id<"loans">;
	approved: Id<"loans">;
	day: (offset: number) => string;
}

type Call = (client: ReturnType<Convex["withIdentity"]>, scene: Scene) => Promise<unknown>;

const firstPage = { numItems: 10, cursor: null };
const drill = {
	name: "Renamed drill",
	category: "power-tools",
	condition: "fair",
	description: "Two batteries.",
} as const;

const calls = {
	"catalog:listed": (client) => client.query(api.catalog.listed, {}),
	"users:ensure": (client) => client.mutation(api.users.ensure, {}),
	"users:me": (client) => client.query(api.users.me, {}),
	"tools:list": (client) => client.query(api.tools.list, { paginationOpts: firstPage }),
	"tools:freeBetween": (client, { day }) =>
		client.query(api.tools.freeBetween, { startDate: day(1), endDate: day(2) }),
	"tools:detail": (client, { toolId }) => client.query(api.tools.detail, { toolId }),
	"tools:mine": (client) => client.query(api.tools.mine, {}),
	"tools:create": (client) => client.mutation(api.tools.create, drill),
	"tools:edit": (client, { toolId }) => client.mutation(api.tools.edit, { toolId, ...drill }),
	"tools:remove": (client, { toolId }) => client.mutation(api.tools.remove, { toolId }),
	"photos:isAvailable": (client) => client.query(api.photos.isAvailable, {}),
	"photos:reserve": (client, { toolId }) => client.mutation(api.photos.reserve, { toolId }),
	"loans:request": (client, { toolId, day }) =>
		client.mutation(api.loans.request, { toolId, startDate: day(10), endDate: day(11) }),
	"loans:approve": (client, { requested }) =>
		client.mutation(api.loans.approve, { loanId: requested }),
	"loans:decline": (client, { requested }) =>
		client.mutation(api.loans.decline, { loanId: requested }),
	"loans:cancel": (client, { requested }) =>
		client.mutation(api.loans.cancel, { loanId: requested }),
	"loans:markReturned": (client, { approved }) =>
		client.mutation(api.loans.markReturned, { loanId: approved }),
	"loans:mine": (client) => client.query(api.loans.mine, {}),
	"loans:incoming": (client) => client.query(api.loans.incoming, {}),
	"admin:loans": (client) => client.query(api.admin.loans, { paginationOpts: firstPage }),
	"admin:lenders": (client) => client.query(api.admin.lenders, {}),
	"admin:listing": (client, { toolId }) => client.query(api.admin.listing, { toolId }),
	"admin:listedBy": (client, { lender }) =>
		client.query(api.admin.listedBy, { userId: lender.userId }),
	"admin:removeListing": (client, { toolId }) =>
		client.mutation(api.admin.removeListing, { toolId }),
	"admin:markTrusted": (client, { lender }) =>
		client.mutation(api.admin.markTrusted, { userId: lender.userId, isTrustedLender: true }),
	"admin:automationHealth": (client) => client.query(api.admin.automationHealth, {}),
} satisfies Record<string, Call>;

/** One cell of the authorization matrix. `lender` and `borrower` say who the parties are. */
interface Cell {
	call: keyof typeof calls;
	as: Who;
	outcome: "OK" | ErrorCode;
	lender?: "owner" | "admin";
	borrower?: "borrower" | "admin";
}

/** Signed out, and signed in to Clerk without a row, get the same answer everywhere. */
function outsiders(call: keyof typeof calls): Cell[] {
	return [
		{ call, as: "anonymous", outcome: "UNAUTHENTICATED" },
		{ call, as: "unregistered", outcome: "UNAUTHENTICATED" },
	];
}

/** Calls any signed-in user may make. */
function anyUser(call: keyof typeof calls): Cell[] {
	return [
		...outsiders(call),
		{ call, as: "stranger", outcome: "OK" },
		{ call, as: "admin", outcome: "OK" },
	];
}

/** Editing and removing a listing: its owner only, whatever their role. */
function ownListing(call: keyof typeof calls): Cell[] {
	return [
		...outsiders(call),
		{ call, as: "owner", outcome: "OK" },
		{ call, as: "stranger", outcome: "FORBIDDEN" },
		{ call, as: "admin", outcome: "FORBIDDEN" },
		{ call, as: "admin", lender: "admin", outcome: "OK" },
	];
}

/** Approve, decline and mark returned: the lender of that loan only. */
function lenderOnly(call: keyof typeof calls): Cell[] {
	return [
		...outsiders(call),
		{ call, as: "owner", outcome: "OK" },
		{ call, as: "borrower", outcome: "FORBIDDEN" },
		{ call, as: "stranger", outcome: "NOT_FOUND" },
		{ call, as: "admin", outcome: "FORBIDDEN" },
		{ call, as: "admin", lender: "admin", outcome: "OK" },
	];
}

/** The three admin powers, the health view and the admin lists. */
function adminOnly(call: keyof typeof calls): Cell[] {
	return [
		...outsiders(call),
		{ call, as: "owner", outcome: "FORBIDDEN" },
		{ call, as: "stranger", outcome: "FORBIDDEN" },
		{ call, as: "admin", outcome: "OK" },
	];
}

const matrix: Cell[] = [
	{ call: "catalog:listed", as: "anonymous", outcome: "OK" },
	{ call: "catalog:listed", as: "stranger", outcome: "OK" },
	{ call: "catalog:listed", as: "admin", outcome: "OK" },
	{ call: "users:ensure", as: "anonymous", outcome: "UNAUTHENTICATED" },
	{ call: "users:ensure", as: "unregistered", outcome: "OK" },
	{ call: "users:ensure", as: "stranger", outcome: "OK" },
	{ call: "users:ensure", as: "admin", outcome: "OK" },
	...anyUser("users:me"),
	...anyUser("tools:list"),
	...anyUser("tools:freeBetween"),
	...anyUser("tools:detail"),
	...anyUser("tools:mine"),
	...anyUser("tools:create"),
	...ownListing("tools:edit"),
	...ownListing("tools:remove"),
	...anyUser("photos:isAvailable"),
	// A picture for a listing is reserved by whoever may edit the listing.
	...ownListing("photos:reserve"),
	...outsiders("loans:request"),
	{ call: "loans:request", as: "stranger", outcome: "OK" },
	{ call: "loans:request", as: "admin", outcome: "OK" },
	{ call: "loans:request", as: "owner", outcome: "FORBIDDEN" },
	{ call: "loans:request", as: "admin", lender: "admin", outcome: "FORBIDDEN" },
	...lenderOnly("loans:approve"),
	...lenderOnly("loans:decline"),
	...lenderOnly("loans:markReturned"),
	...outsiders("loans:cancel"),
	{ call: "loans:cancel", as: "borrower", outcome: "OK" },
	{ call: "loans:cancel", as: "owner", outcome: "FORBIDDEN" },
	{ call: "loans:cancel", as: "stranger", outcome: "NOT_FOUND" },
	{ call: "loans:cancel", as: "admin", outcome: "FORBIDDEN" },
	{ call: "loans:cancel", as: "admin", borrower: "admin", outcome: "OK" },
	...anyUser("loans:mine"),
	...anyUser("loans:incoming"),
	...adminOnly("admin:loans"),
	...adminOnly("admin:lenders"),
	...adminOnly("admin:listing"),
	...adminOnly("admin:listedBy"),
	...adminOnly("admin:removeListing"),
	...adminOnly("admin:markTrusted"),
	...adminOnly("admin:automationHealth"),
];

async function cast() {
	return {
		owner: await world.join({ firstName: "Omar" }),
		borrower: await world.join({ firstName: "Bea" }),
		stranger: await world.join({ firstName: "Sam" }),
		admin: await world.join({ firstName: "Ana", role: "admin" }),
	};
}

async function everyRow() {
	return await world.t.run(async (ctx) => ({
		users: await ctx.db.query("users").collect(),
		tools: await ctx.db.query("tools").collect(),
		loans: await ctx.db.query("loans").collect(),
		notifications: await ctx.db.query("notifications").collect(),
		auditLog: await ctx.db.query("auditLog").collect(),
		photos: await ctx.db.query("photos").collect(),
	}));
}

describe("authorization matrix", () => {
	it("covers every public function", async () => {
		const names = (await publicFunctions()).map((found) => found.name);

		expect(Object.keys(calls).sort()).toEqual([...names].sort());
		expect([...new Set(matrix.map((cell) => cell.call))].sort()).toEqual([...names].sort());
	});

	const complete = (cell: Cell): Required<Cell> => ({
		lender: "owner",
		borrower: "borrower",
		...cell,
	});

	it.each(matrix.map(complete))(
		"$call as $as (lender $lender, borrower $borrower) gives $outcome",
		async ({ call, as, outcome, lender, borrower }) => {
			// Off, every reservation is refused, whoever asks.
			world.servePhotos();
			const members = await cast();
			const toolId = await world.list(members[lender]);
			const bookedToolId = await world.list(members[lender], { name: "Stepladder" });
			const parties = { lender: members[lender], borrower: members[borrower] };
			const scene: Scene = {
				lender: parties.lender,
				toolId,
				requested: await world.lend({
					...parties,
					toolId,
					startsIn: 3,
					endsIn: 4,
					status: "requested",
				}),
				approved: await world.lend({ ...parties, toolId: bookedToolId, startsIn: 1, endsIn: 2 }),
				day: (offset) => world.day(offset),
			};
			const client =
				as === "anonymous"
					? world.t
					: as === "unregistered"
						? world.t.withIdentity({
								tokenIdentifier: `${TEST_WORLD.ISSUER}|nobody`,
								email: "nobody@example.com",
								givenName: "Nobody",
							})
						: members[as].client;
			const before = await everyRow();

			const run: Call = calls[call];
			const answer = run(client, scene);

			if (outcome === "OK") {
				await expect(answer).resolves.not.toBeUndefined();
				return;
			}
			await expectRefusal(answer, outcome);
			expect(await everyRow()).toEqual(before);
		},
	);

	it("shows a loan to its two parties and to an admin, and to nobody else", async () => {
		const { owner, borrower, stranger, admin } = await cast();
		const toolId = await world.list(owner);
		const loanId = await world.lend({
			toolId,
			lender: owner,
			borrower,
			startsIn: 1,
			endsIn: 2,
		});
		const idsOf = (loans: { loanId: Id<"loans"> }[]) => loans.map((loan) => loan.loanId);
		const seenBy = async ({ client }: Member) => [
			...idsOf(await client.query(api.loans.mine, {})),
			...idsOf(await client.query(api.loans.incoming, {})),
		];

		expect(await seenBy(owner)).toEqual([loanId]);
		expect(await seenBy(borrower)).toEqual([loanId]);
		expect(await seenBy(stranger)).toEqual([]);
		expect(await seenBy(admin)).toEqual([]);
		const all = await admin.client.query(api.admin.loans, { paginationOpts: firstPage });
		expect(idsOf(all.page)).toEqual([loanId]);
	});

	it("forbids both admin lookups to a non-admin, even for an id that names nothing", async () => {
		const { stranger } = await cast();

		await expectRefusal(
			stranger.client.query(api.admin.listing, { toolId: "abc" }),
			"FORBIDDEN",
		);
		await expectRefusal(
			stranger.client.query(api.admin.listedBy, { userId: "abc" }),
			"FORBIDDEN",
		);
	});
});

describe("admin.removeListing", () => {
	it("unlists the tool, records it, keeps the approved loan and declines open requests", async () => {
		const { owner, borrower, stranger, admin } = await cast();
		const toolId = await world.list(owner);
		const parties = { toolId, lender: owner };
		const out = await world.lend({ ...parties, borrower, startsIn: 0, endsIn: 2 });
		const waiting = await world.lend({
			...parties,
			borrower: stranger,
			startsIn: 5,
			endsIn: 6,
			status: "requested",
		});
		const alsoWaiting = await world.lend({
			...parties,
			borrower: admin,
			startsIn: 8,
			endsIn: 9,
			status: "requested",
		});

		await admin.client.mutation(api.admin.removeListing, { toolId });

		expect(await world.tool(toolId)).toMatchObject({
			isListed: false,
			removedBy: "admin",
			removedAt: expect.any(Number),
		});
		expect(await world.t.run(async (ctx) => ctx.db.query("auditLog").collect())).toEqual([
			expect.objectContaining({
				actorId: admin.userId,
				action: "listing.removed",
				targetType: "tools",
				targetId: toolId,
				at: expect.any(Number),
			}),
		]);
		expect((await world.loan(out)).status).toBe("approved");
		expect(await world.notifications(out)).toEqual([]);
		for (const [loanId, recipient] of [
			[waiting, stranger],
			[alsoWaiting, admin],
		] as const) {
			expect((await world.loan(loanId)).status).toBe("declined");
			expect(await world.notifications(loanId)).toEqual([
				expect.objectContaining({ kind: "loan.declined", recipientId: recipient.userId }),
			]);
		}
		expect(await world.t.query(api.catalog.listed, {})).toEqual([]);

		await owner.client.mutation(api.loans.markReturned, { loanId: out });

		expect((await world.loan(out)).status).toBe("returned");
	});

	it("refuses a listing that is already removed and writes no second audit row", async () => {
		const { owner, admin } = await cast();
		const toolId = await world.list(owner);
		await admin.client.mutation(api.admin.removeListing, { toolId });

		await expectRefusal(
			admin.client.mutation(api.admin.removeListing, { toolId }),
			"INVALID_TRANSITION",
		);
		expect(await world.t.run(async (ctx) => ctx.db.query("auditLog").collect())).toHaveLength(1);
	});
});

describe("admin.listing", () => {
	it("gives the tool, the lender's account and the open loans with both addresses", async () => {
		const { owner, borrower, admin } = await cast();
		const toolId = await world.list(owner, { description: "Two batteries." });
		const loanId = await world.lend({
			toolId,
			lender: owner,
			borrower,
			startsIn: 0,
			endsIn: 2,
		});
		const tool = {
			toolId,
			name: "Cordless drill",
			category: "power-tools",
			condition: "good",
			photo: null,
		};
		const ownerName = { firstName: "Omar", lastInitial: "T", isTrustedLender: false };

		expect(await admin.client.query(api.admin.listing, { toolId })).toEqual({
			...tool,
			description: "Two batteries.",
			isOnLoan: true,
			dueDate: world.day(2),
			isOwn: false,
			isListed: true,
			lender: { ...ownerName, userId: owner.userId, email: owner.email, listingCount: 1 },
			openLoans: [
				{
					loanId,
					tool: { ...tool, isListed: true },
					startDate: world.day(0),
					endDate: world.day(2),
					status: "approved",
					isOverdue: false,
					daysOverdue: 0,
					requestedAt: expect.any(Number),
					decidedAt: expect.any(Number),
					returnedAt: null,
					activity: [],
					lender: { ...ownerName, email: owner.email },
					borrower: { firstName: "Bea", lastInitial: "T", email: borrower.email },
				},
			],
		});
	});

	it("holds the requests and approved loans on the tool by start date, and no closed one", async () => {
		const { owner, borrower, admin } = await cast();
		const toolId = await world.list(owner);
		const otherTool = await world.list(owner);
		const lend = (startsIn: number, status: LoanStatus, on: Id<"tools"> = toolId) =>
			world.lend({
				toolId: on,
				lender: owner,
				borrower,
				startsIn,
				endsIn: startsIn + 1,
				status,
			});
		const fourth = await lend(12, "requested");
		const first = await lend(0, "approved");
		const second = await lend(3, "requested");
		const third = await lend(6, "approved");
		for (const status of ["returned", "declined", "cancelled", "expired"] as const) {
			await lend(-5, status);
		}
		await lend(1, "approved", otherTool);

		const { openLoans } = await admin.client.query(api.admin.listing, { toolId });

		expect(openLoans.map((loan) => loan.loanId)).toEqual([first, second, third, fourth]);
	});

	it("still answers once the listing is removed", async () => {
		const { owner, borrower, admin } = await cast();
		const toolId = await world.list(owner);
		const out = await world.lend({ toolId, lender: owner, borrower, startsIn: 0, endsIn: 2 });
		await admin.client.mutation(api.admin.removeListing, { toolId });

		const listing = await admin.client.query(api.admin.listing, { toolId });

		expect(listing).toMatchObject({ isListed: false, isOnLoan: true });
		expect(listing.openLoans.map((loan) => loan.loanId)).toEqual([out]);
	});

	it("counts the lender's listed tools only", async () => {
		const { owner, stranger, admin } = await cast();
		const toolId = await world.list(owner);
		await world.list(owner);
		await world.list(owner, { isListed: false, removedBy: "owner" });
		await world.list(stranger);

		const { lender } = await admin.client.query(api.admin.listing, { toolId });

		expect(lender.listingCount).toBe(2);
	});

	it("does not find a tool that does not exist", async () => {
		const { owner, admin } = await cast();
		const toolId = await world.list(owner);
		await world.t.run((ctx) => ctx.db.delete(toolId));

		await expectRefusal(admin.client.query(api.admin.listing, { toolId }), "NOT_FOUND");
	});

	it("does not find a tool by an id that names no tool", async () => {
		const { owner, admin } = await cast();

		for (const toolId of ["abc", owner.userId]) {
			await expectRefusal(admin.client.query(api.admin.listing, { toolId }), "NOT_FOUND");
		}
	});
});

describe("admin.listedBy", () => {
	it("gives what one user lists, newest first, without removed tools", async () => {
		const { owner, borrower, stranger, admin } = await cast();
		const older = await world.list(owner);
		await world.list(owner, { isListed: false, removedBy: "owner" });
		const newer = await world.list(owner, { name: "Stepladder" });
		await world.list(stranger);
		await world.lend({ toolId: newer, lender: owner, borrower, startsIn: 0, endsIn: 2 });

		const listed = await admin.client.query(api.admin.listedBy, { userId: owner.userId });

		expect(
			listed.map(({ toolId, isOnLoan, dueDate }) => ({ toolId, isOnLoan, dueDate })),
		).toEqual([
			{ toolId: newer, isOnLoan: true, dueDate: world.day(2) },
			{ toolId: older, isOnLoan: false, dueDate: null },
		]);
	});

	it("gives nothing for a user who lists nothing", async () => {
		const { owner, stranger, admin } = await cast();
		await world.list(owner, { isListed: false, removedBy: "admin" });

		for (const { userId } of [owner, stranger]) {
			expect(await admin.client.query(api.admin.listedBy, { userId })).toEqual([]);
		}
	});

	it("does not find a user who does not exist", async () => {
		const { owner, admin } = await cast();
		await world.t.run((ctx) => ctx.db.delete(owner.userId));

		await expectRefusal(
			admin.client.query(api.admin.listedBy, { userId: owner.userId }),
			"NOT_FOUND",
		);
	});

	it("does not find a user by an id that names no user", async () => {
		const { owner, admin } = await cast();
		const toolId = await world.list(owner);

		for (const userId of ["abc", toolId]) {
			await expectRefusal(admin.client.query(api.admin.listedBy, { userId }), "NOT_FOUND");
		}
	});
});

describe("admin.markTrusted", () => {
	async function audit() {
		const rows = await world.t.run(async (ctx) => ctx.db.query("auditLog").collect());
		return rows.map(({ actorId, action, targetType, targetId }) => ({
			actorId,
			action,
			targetType,
			targetId,
		}));
	}

	it("sets the badge and records each change once", async () => {
		const { owner, stranger, admin } = await cast();
		const toolId = await world.list(owner);
		const mark = (isTrustedLender: boolean) =>
			admin.client.mutation(api.admin.markTrusted, {
				userId: owner.userId,
				isTrustedLender,
			});
		const badge = async () =>
			(await stranger.client.query(api.tools.detail, { toolId })).lender.isTrustedLender;
		const row = (action: "lender.trusted" | "lender.untrusted") => ({
			actorId: admin.userId,
			action,
			targetType: "users",
			targetId: owner.userId,
		});

		await mark(true);
		await mark(true);

		expect(await badge()).toBe(true);
		expect(await audit()).toEqual([row("lender.trusted")]);

		await mark(false);

		expect(await badge()).toBe(false);
		expect(await audit()).toEqual([row("lender.trusted"), row("lender.untrusted")]);
	});

	it("refuses a user that does not exist", async () => {
		const { owner, admin } = await cast();
		await world.t.run(async (ctx) => {
			await ctx.db.delete(owner.userId);
		});

		await expectRefusal(
			admin.client.mutation(api.admin.markTrusted, {
				userId: owner.userId,
				isTrustedLender: true,
			}),
			"NOT_FOUND",
		);
		expect(await audit()).toEqual([]);
	});
});

describe("response shapes", () => {
	const statuses: LoanStatus[] = [
		"requested",
		"approved",
		"returned",
		"declined",
		"cancelled",
		"expired",
	];

	function addressesIn(response: unknown): string[] {
		return [...new Set(JSON.stringify(response).match(/[\w.+-]+@[\w.-]+/g) ?? [])];
	}

	/** One loan of every status between the owner and the borrower, each with history. */
	async function history() {
		const members = await cast();
		const { owner, borrower } = members;
		const toolId = await world.list(owner);
		for (const [position, status] of statuses.entries()) {
			const loanId = await world.lend({
				toolId,
				lender: owner,
				borrower,
				startsIn: position * 3,
				endsIn: position * 3 + 1,
				status,
			});
			await world.notify({
				loanId,
				recipientId: borrower.userId,
				status: "dead",
				claimedBy: "execution-17",
				lastError: "the mail server refused the message",
			});
		}
		return { ...members, toolId };
	}

	async function userFacing({ client }: Member, toolId: Id<"tools">) {
		return {
			catalog: await client.query(api.catalog.listed, {}),
			me: await client.query(api.users.me, {}),
			list: await client.query(api.tools.list, { paginationOpts: firstPage }),
			detail: await client.query(api.tools.detail, { toolId }),
			listings: await client.query(api.tools.mine, {}),
			borrowed: await client.query(api.loans.mine, {}),
			incoming: await client.query(api.loans.incoming, {}),
		};
	}

	it("carry no identity subject and no outbox internals", async () => {
		const { owner, borrower, stranger, admin, toolId } = await history();
		const responses = [
			await userFacing(owner, toolId),
			await userFacing(borrower, toolId),
			await userFacing(stranger, toolId),
			await userFacing(admin, toolId),
			await admin.client.query(api.admin.loans, { paginationOpts: firstPage }),
			await admin.client.query(api.admin.lenders, {}),
			await admin.client.query(api.admin.listing, { toolId }),
			await admin.client.query(api.admin.listedBy, { userId: owner.userId }),
		];
		const text = JSON.stringify(responses);

		for (const secret of [
			"tokenIdentifier",
			TEST_WORLD.ISSUER,
			"claimedBy",
			"execution-17",
			"lastError",
			"refused the message",
		]) {
			expect(text).not.toContain(secret);
		}
	});

	it("give an anonymous visitor the name, category and loan state only", async () => {
		await history();

		const catalog = await world.t.query(api.catalog.listed, {});

		expect(catalog.map((tool) => Object.keys(tool).sort())).toEqual([
			["category", "isOnLoan", "name"],
		]);
	});

	it("show no address on tools, and a user only their own on their profile", async () => {
		const { owner, borrower, stranger, admin, toolId } = await history();

		for (const member of [owner, borrower, stranger, admin]) {
			const { catalog, me, list, detail, listings } = await userFacing(member, toolId);
			expect(addressesIn([catalog, list, detail, listings])).toEqual([]);
			expect(addressesIn(me)).toEqual([member.email]);
		}
	});

	it("show the other party's address on approved loans only", async () => {
		const { owner, borrower, stranger, admin, toolId } = await history();

		const asBorrower = await userFacing(borrower, toolId);
		const asLender = await userFacing(owner, toolId);

		expect(asBorrower.borrowed).toHaveLength(statuses.length);
		for (const loan of asBorrower.borrowed) {
			expect(loan.lender.email).toBe(loan.status === "approved" ? owner.email : null);
		}
		expect(addressesIn(asBorrower.borrowed)).toEqual([owner.email]);
		expect(asLender.incoming).toHaveLength(statuses.length);
		for (const loan of asLender.incoming) {
			expect(loan.borrower.email).toBe(loan.status === "approved" ? borrower.email : null);
		}
		expect(addressesIn(asLender.incoming)).toEqual([borrower.email]);
		for (const outsider of [stranger, admin]) {
			const { borrowed, incoming } = await userFacing(outsider, toolId);
			expect([borrowed, incoming]).toEqual([[], []]);
		}
	});
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SIGNATURE } from "../shared/constants";
import { Signer } from "../shared/signer";
import type { StoredPhoto, ToolPhoto } from "../shared/types";
import { api, internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { DURATION } from "./constants";
import { TEST_WORLD } from "./testing/constants";
import type { Member } from "./testing/types";
import { World, expectRefusal } from "./testing/world.fixture";

const { PHOTOS_URL, PHOTOS_SECRET } = TEST_WORLD.PHOTOS;
const MINUTE_MS = 60 * DURATION.SECOND_MS;
/** From the signing of a ticket until a delete is the last one. */
const TICKET_DEAD_MS = 2 * SIGNATURE.TOLERANCE_MS;

let world: World;
let lender: Member;
let borrower: Member;
let admin: Member;

beforeEach(async () => {
	world = await World.make();
	world.servePhotos();
	// The service answers a delete with 204.
	world.fetch.mockImplementation(async () => new Response(null, { status: 204 }));
	lender = await world.join({ firstName: "Lena" });
	borrower = await world.join({ firstName: "Bo" });
	admin = await world.join({ firstName: "Ada", role: "admin" });
});

afterEach(() => {
	world.end();
	vi.restoreAllMocks();
});

const listing = {
	name: "Hedge trimmer",
	category: "garden",
	condition: "good",
	description: "",
} as const;

/** The addresses an answer gives for a stored picture. */
function shown({ key, width, height }: StoredPhoto): ToolPhoto {
	return { large: `${PHOTOS_URL}/${key}/large`, small: `${PHOTOS_URL}/${key}/small`, width, height };
}

/** A tool of the lender's, listed with a picture through the functions a page calls. */
async function pictured(): Promise<{ toolId: Id<"tools">; stored: StoredPhoto }> {
	const stored = await world.storePhoto(lender);
	const { toolId } = await lender.client.mutation(api.tools.create, { ...listing, photo: stored });
	return { toolId, stored };
}

async function row(key: string): Promise<Doc<"photos"> | undefined> {
	return (await world.photos()).find((photo) => photo.key === key);
}

async function onlyRow(): Promise<Doc<"photos">> {
	const rows = await world.photos();
	expect(rows).toHaveLength(1);
	return rows[0];
}

async function countTools(): Promise<number> {
	return world.t.run(async (ctx) => (await ctx.db.query("tools").collect()).length);
}

/** Runs the cron's sweep and whatever it scheduled. */
async function sweep(): Promise<void> {
	await world.t.mutation(internal.photos.sweep, {});
	await world.advance(0);
}

/** The keys named by the deletes sent so far, in order. */
function deleted(): string[] {
	return world.fetch.mock.calls
		.filter(([, init]) => init?.method === "DELETE")
		.map(([address]) => String(address).slice(`${PHOTOS_URL}/`.length));
}

describe("with the service off", () => {
	/** A row and a tool that shows it, as they would stand if the service had been on. */
	async function left(): Promise<Id<"tools">> {
		const { toolId } = await pictured();
		for (const name of Object.keys(TEST_WORLD.PHOTOS)) vi.stubEnv(name, undefined);
		return toolId;
	}

	it.each(["PHOTOS_URL", "PHOTOS_SECRET"])("is off without %s", async (name) => {
		expect(await lender.client.query(api.photos.isAvailable, {})).toBe(true);
		vi.stubEnv(name, "");

		expect(await lender.client.query(api.photos.isAvailable, {})).toBe(false);
		await expectRefusal(lender.client.mutation(api.photos.reserve, {}), "INVALID_TRANSITION");
		expect(await world.photos()).toEqual([]);
	});

	it("shows no picture, also where a row has one", async () => {
		const toolId = await left();

		expect((await lender.client.query(api.tools.detail, { toolId })).photo).toBeNull();
		expect((await lender.client.query(api.tools.mine, {}))[0].photo).toBeNull();
		expect((await world.tool(toolId)).photo).toBeDefined();
	});

	it.each(["a picture", "null"])("refuses %s as an argument and changes nothing", async (what) => {
		const stored = await world.storePhoto(lender);
		const toolId = await left();
		const before = await world.tool(toolId);
		const photo = what === "null" ? null : stored;

		await expectRefusal(
			lender.client.mutation(api.tools.edit, { toolId, ...listing, photo }),
			"INVALID_INPUT",
		);
		if (photo) {
			await expectRefusal(
				lender.client.mutation(api.tools.create, { ...listing, photo }),
				"INVALID_INPUT",
			);
		}

		expect(await world.tool(toolId)).toEqual(before);
		expect(await countTools()).toBe(1);
	});

	it("still edits a listing without the argument, and keeps what the row has", async () => {
		const toolId = await left();
		const { photo } = await world.tool(toolId);

		await lender.client.mutation(api.tools.edit, { toolId, ...listing });

		expect((await world.tool(toolId)).photo).toEqual(photo);
	});

	it("sweeps nothing", async () => {
		await world.storePhoto(lender);
		for (const name of Object.keys(TEST_WORLD.PHOTOS)) vi.stubEnv(name, undefined);
		await world.advance(2 * 60 * MINUTE_MS);
		const before = await world.photos();

		await sweep();

		expect(await world.photos()).toEqual(before);
		expect(world.fetch).not.toHaveBeenCalled();
	});
});

describe("reserve", () => {
	it("is refused to a caller who is not signed in", async () => {
		await expectRefusal(world.t.mutation(api.photos.reserve, {}), "UNAUTHENTICATED");
		await expectRefusal(world.t.query(api.photos.isAvailable, {}), "UNAUTHENTICATED");
	});

	it("is refused for someone else's tool and for a removed one", async () => {
		const toolId = await world.list(lender);
		const removed = await world.list(lender, { isListed: false, removedBy: "owner" });

		await expectRefusal(borrower.client.mutation(api.photos.reserve, { toolId }), "FORBIDDEN");
		await expectRefusal(admin.client.mutation(api.photos.reserve, { toolId }), "FORBIDDEN");
		await expectRefusal(
			lender.client.mutation(api.photos.reserve, { toolId: removed }),
			"INVALID_TRANSITION",
		);
		expect(await world.photos()).toEqual([]);
	});

	it.each(["a listed tool", "a new listing"])("gives a ticket for %s", async (what) => {
		const toolId = what === "a new listing" ? undefined : await world.list(lender);

		const ticket = await lender.client.mutation(api.photos.reserve, { toolId });

		const photo = await onlyRow();
		const timestamp = ticket.headers[SIGNATURE.TIMESTAMP_HEADER];
		expect(ticket.address).toBe(`${PHOTOS_URL}/${photo.key}`);
		expect(photo.key).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/);
		expect(photo).toMatchObject({
			ownerId: lender.userId,
			status: "reserved",
			ticketEndsAt: Number(timestamp) * DURATION.SECOND_MS + SIGNATURE.TOLERANCE_MS,
			attempts: 0,
		});
		expect(photo.toolId).toBe(toolId);
		expect(photo.dueAt).toBeCloseTo(Date.now() + 60 * MINUTE_MS, -2);

		const verifies = (method: string, path: string) =>
			new Signer().verify({
				message: `${timestamp}.${method}.${path}`,
				signature: ticket.headers[SIGNATURE.HEADER],
				secrets: [PHOTOS_SECRET],
			});
		expect(await verifies("PUT", `/photos/${photo.key}`)).toBe(true);
		expect(await verifies("DELETE", `/photos/${photo.key}`)).toBe(false);
		expect(await verifies("PUT", "/photos/another")).toBe(false);
	});

	it("limits how fast one user can reserve", async () => {
		for (let count = 0; count < 10; count++) {
			await lender.client.mutation(api.photos.reserve, {});
		}

		await expectRefusal(lender.client.mutation(api.photos.reserve, {}), "LIMIT_REACHED");
		await borrower.client.mutation(api.photos.reserve, {});
		expect(await world.photos()).toHaveLength(11);
	});
});

describe("create and edit", () => {
	it("list a tool without a picture", async () => {
		const { toolId } = await lender.client.mutation(api.tools.create, listing);

		expect((await world.tool(toolId)).photo).toBeUndefined();
		expect((await lender.client.query(api.tools.detail, { toolId })).photo).toBeNull();
		expect(await world.photos()).toEqual([]);
	});

	it("list a tool with a picture", async () => {
		const { toolId, stored } = await pictured();

		const { key, width, height } = stored;
		expect((await world.tool(toolId)).photo).toEqual({ key, width, height });
		const photo = await onlyRow();
		expect(photo).toMatchObject({ status: "attached", toolId });
		expect(photo.dueAt).toBeUndefined();
		expect((await borrower.client.query(api.tools.detail, { toolId })).photo).toEqual(
			shown(stored),
		);
	});

	it.each<[string, (stored: StoredPhoto) => Promise<StoredPhoto>]>([
		["a receipt for another size", async (stored) => ({ ...stored, width: stored.width - 1 })],
		[
			"the receipt of another key",
			async (stored) => ({ ...stored, receipt: (await world.storePhoto(lender)).receipt }),
		],
		["someone else's picture", async () => world.storePhoto(borrower)],
		[
			"a picture reserved for another tool",
			async () => world.storePhoto(lender, { toolId: await world.list(lender) }),
		],
	])("refuse %s", async (_, change) => {
		const toolId = await world.list(lender);
		const forNew = await change(await world.storePhoto(lender));
		const forTool = await change(await world.storePhoto(lender, { toolId }));
		const before = { tools: await countTools(), tool: await world.tool(toolId) };
		const rows = await world.photos();

		await expectRefusal(
			lender.client.mutation(api.tools.create, { ...listing, photo: forNew }),
			"INVALID_INPUT",
		);
		await expectRefusal(
			lender.client.mutation(api.tools.edit, { toolId, ...listing, photo: forTool }),
			"INVALID_INPUT",
		);

		expect({ tools: await countTools(), tool: await world.tool(toolId) }).toEqual(before);
		expect(await world.photos()).toEqual(rows);
	});

	it("take a picture only for what it was reserved for", async () => {
		const toolId = await world.list(lender);
		const forNew = await world.storePhoto(lender);
		const forTool = await world.storePhoto(lender, { toolId });

		await expectRefusal(
			lender.client.mutation(api.tools.create, { ...listing, photo: forTool }),
			"INVALID_INPUT",
		);
		await expectRefusal(
			lender.client.mutation(api.tools.edit, { toolId, ...listing, photo: forNew }),
			"INVALID_INPUT",
		);
	});

	it("take a key once", async () => {
		const { toolId, stored } = await pictured();

		await expectRefusal(
			lender.client.mutation(api.tools.create, { ...listing, photo: stored }),
			"INVALID_INPUT",
		);
		await expectRefusal(
			lender.client.mutation(api.tools.edit, { toolId, ...listing, photo: stored }),
			"INVALID_INPUT",
		);

		expect(await countTools()).toBe(1);
		expect(await onlyRow()).toMatchObject({ status: "attached" });
	});

	it("keep the picture on an edit that says nothing of it", async () => {
		const { toolId, stored } = await pictured();

		await lender.client.mutation(api.tools.edit, { toolId, ...listing, name: "Long trimmer" });
		await world.advance(0);

		expect((await lender.client.query(api.tools.detail, { toolId })).photo).toEqual(shown(stored));
		expect(deleted()).toEqual([]);
	});

	it("put a picture on a listing that had none", async () => {
		const toolId = await world.list(lender);
		const stored = await world.storePhoto(lender, { toolId });

		await lender.client.mutation(api.tools.edit, { toolId, ...listing, photo: stored });

		expect((await lender.client.query(api.tools.detail, { toolId })).photo).toEqual(shown(stored));
	});

	it("take the picture away on null", async () => {
		const { toolId, stored } = await pictured();

		await lender.client.mutation(api.tools.edit, { toolId, ...listing, photo: null });

		expect((await world.tool(toolId)).photo).toBeUndefined();
		expect(await onlyRow()).toMatchObject({ status: "discarded" });
		await world.advance(0);
		expect(deleted()).toEqual([stored.key]);
	});

	it("put a new picture in place of the old one and delete that", async () => {
		const { toolId, stored: old } = await pictured();
		const stored = await world.storePhoto(lender, { toolId });

		await lender.client.mutation(api.tools.edit, { toolId, ...listing, photo: stored });
		await world.advance(0);

		expect((await lender.client.query(api.tools.detail, { toolId })).photo).toEqual(shown(stored));
		expect(await row(stored.key)).toMatchObject({ status: "attached" });
		expect(await row(old.key)).toMatchObject({ status: "discarded" });
		expect(deleted()).toEqual([old.key]);
	});
});

describe("removing a listing", () => {
	it.each(["owner", "admin"])("by the %s puts its picture away", async (who) => {
		const { toolId, stored } = await pictured();
		await world.lend({ toolId, lender, borrower, startsIn: -5, endsIn: -3, status: "returned" });

		if (who === "owner") await lender.client.mutation(api.tools.remove, { toolId });
		else await admin.client.mutation(api.admin.removeListing, { toolId });

		expect((await world.tool(toolId)).photo).toBeUndefined();
		expect(await onlyRow()).toMatchObject({ status: "discarded" });
		expect((await lender.client.query(api.tools.detail, { toolId })).photo).toBeNull();
		expect((await lender.client.query(api.tools.mine, {}))[0].photo).toBeNull();
		expect((await borrower.client.query(api.loans.mine, {}))[0].tool.photo).toBeNull();
		expect((await admin.client.query(api.admin.listing, { toolId })).photo).toBeNull();

		await world.advance(0);

		expect(world.fetch).toHaveBeenCalledTimes(1);
		const [address, init] = world.fetch.mock.calls[0];
		const headers = new Headers(init?.headers);
		expect(address).toBe(`${PHOTOS_URL}/${stored.key}`);
		expect(init?.method).toBe("DELETE");
		const timestamp = headers.get(SIGNATURE.TIMESTAMP_HEADER);
		expect(
			await new Signer().verify({
				message: `${timestamp}.DELETE./photos/${stored.key}`,
				signature: headers.get(SIGNATURE.HEADER),
				secrets: [PHOTOS_SECRET],
			}),
		).toBe(true);
	});

	it("that is refused keeps the picture", async () => {
		const { toolId, stored } = await pictured();
		await world.lend({ toolId, lender, borrower, startsIn: 1, endsIn: 2 });

		await expectRefusal(lender.client.mutation(api.tools.remove, { toolId }), "INVALID_TRANSITION");
		await world.advance(0);

		expect((await lender.client.query(api.tools.detail, { toolId })).photo).toEqual(shown(stored));
		expect(deleted()).toEqual([]);
	});
});

describe("the delete", () => {
	/** Takes the picture off a listing, once its ticket is long dead or while it still works. */
	async function discard({ after = TICKET_DEAD_MS }: { after?: number } = {}): Promise<string> {
		const { toolId, stored } = await pictured();
		await world.advance(after);
		await lender.client.mutation(api.tools.remove, { toolId });
		await world.advance(0);
		return stored.key;
	}

	it("removes the row when it was sent after the ticket's end", async () => {
		const key = await discard();

		expect(deleted()).toEqual([key]);
		expect(await world.photos()).toEqual([]);
	});

	it.each([
		["while the ticket works", 0],
		["just after the ticket, within the margin for the clocks", SIGNATURE.TOLERANCE_MS + MINUTE_MS],
	])("sent %s keeps the row and deletes once more", async (_, after) => {
		const key = await discard({ after });

		const kept = await onlyRow();
		expect(kept).toMatchObject({
			status: "discarded",
			attempts: 0,
			dueAt: kept.ticketEndsAt + SIGNATURE.TOLERANCE_MS,
		});
		await sweep();
		expect(deleted()).toEqual([key]);

		await world.advance((kept.dueAt ?? 0) - Date.now());
		await sweep();

		expect(deleted()).toEqual([key, key]);
		expect(await world.photos()).toEqual([]);
	});

	it("is tried again after 5 minutes, 15 minutes, an hour and then every hour", async () => {
		world.fetch.mockImplementation(async () => new Response(null, { status: 500 }));
		const key = await discard();

		for (const [index, wait] of [5, 15, 60, 60, 60, 60].entries()) {
			const { attempts, dueAt = 0 } = await onlyRow();
			expect(attempts).toBe(index + 1);
			expect(dueAt - Date.now()).toBeGreaterThan(wait * MINUTE_MS - DURATION.SECOND_MS);
			expect(dueAt - Date.now()).toBeLessThanOrEqual(wait * MINUTE_MS);

			await world.advance(dueAt - Date.now() - DURATION.SECOND_MS);
			await sweep();
			expect(deleted()).toHaveLength(index + 1);
			await world.advance(DURATION.SECOND_MS);
			await sweep();
			expect(deleted()).toHaveLength(index + 2);
		}

		world.fetch.mockImplementation(async () => new Response(null, { status: 204 }));
		await world.advance(60 * MINUTE_MS);
		await sweep();
		expect(deleted().at(-1)).toBe(key);
		expect(await world.photos()).toEqual([]);
	});

	it.each([
		["an answer that is not 204", "refused", async () => new Response(null, { status: 200 })],
		["no connection", "unreachable", async () => Promise.reject(new TypeError("no route"))],
	])("keeps the row on %s and logs closed words", async (_, code, answer) => {
		world.fetch.mockImplementation(answer);
		const log = vi.spyOn(console, "log");

		const key = await discard();

		expect(await onlyRow()).toMatchObject({ status: "discarded", attempts: 1 });
		const lines = log.mock.calls.map(([line]) => String(line));
		expect(lines.map((line) => JSON.parse(line)).filter(({ event }) => event === "delete")).toEqual(
			[{ event: "delete", code, photoId: (await onlyRow())._id, attempt: 1 }],
		);
		expect(lines.join()).not.toContain(key);
	});

	it("gives up waiting for an answer and keeps the row", async () => {
		world.fetch.mockImplementation(
			(_, init) =>
				new Promise<Response>((_, reject) =>
					init?.signal?.addEventListener("abort", () => reject(new Error("aborted"))),
				),
		);
		// Written here, so that no scheduled delete of the same row runs next to this one.
		const photoId = await world.t.run(async (ctx) =>
			ctx.db.insert("photos", {
				key: "waiting",
				ownerId: lender.userId,
				status: "discarded",
				ticketEndsAt: 0,
				dueAt: Date.now(),
				attempts: 0,
			}),
		);

		const erasure = world.t.action(internal.photos.erase, { photoId });
		// The limit starts with the request, which follows real work on the signature.
		await vi.waitFor(() => expect(world.fetch).toHaveBeenCalledTimes(1));
		await vi.advanceTimersByTimeAsync(10 * DURATION.SECOND_MS);
		await erasure;

		expect(await onlyRow()).toMatchObject({ status: "discarded", attempts: 1 });
	});

	it("takes no report from an attempt that another has followed", async () => {
		world.fetch.mockImplementation(async () => new Response(null, { status: 500 }));
		await discard();
		const { _id: photoId } = await onlyRow();

		await world.t.mutation(internal.photos.settleErase, { photoId, attempt: 0, isLast: true });

		expect(await world.photos()).toHaveLength(1);
	});

	it("is never sent for a picture a listing shows", async () => {
		await pictured();
		const { _id: photoId } = await onlyRow();
		await world.advance(2 * 60 * MINUTE_MS);

		await sweep();
		await world.t.action(internal.photos.erase, { photoId });

		expect(deleted()).toEqual([]);
		expect(await onlyRow()).toMatchObject({ status: "attached", attempts: 0 });
	});

	it("takes a reservation no listing took once it is an hour old", async () => {
		const { key } = await world.storePhoto(lender);
		await world.advance(59 * MINUTE_MS);
		await sweep();
		expect(await onlyRow()).toMatchObject({ status: "reserved" });

		await world.advance(MINUTE_MS);
		await sweep();

		expect(deleted()).toEqual([key]);
		expect(await world.photos()).toEqual([]);
	});
});

describe("answers that carry a tool", () => {
	it("all carry its picture, and the public catalog does not", async () => {
		const { toolId, stored } = await pictured();
		await world.lend({ toolId, lender, borrower, startsIn: 1, endsIn: 2 });
		const paginationOpts = { numItems: 10, cursor: null };
		const photo = shown(stored);

		const { page } = await borrower.client.query(api.tools.list, { paginationOpts });
		const [mine] = await lender.client.query(api.tools.mine, {});
		const [borrowed] = await borrower.client.query(api.loans.mine, {});
		const [incoming] = await lender.client.query(api.loans.incoming, {});
		const all = await admin.client.query(api.admin.loans, { paginationOpts });
		const opened = await admin.client.query(api.admin.listing, { toolId });
		const [listedBy] = await admin.client.query(api.admin.listedBy, { userId: lender.userId });

		for (const carried of [
			page[0],
			await borrower.client.query(api.tools.detail, { toolId }),
			mine,
			borrowed.tool,
			incoming.tool,
			all.page[0].tool,
			opened,
			opened.openLoans[0].tool,
			listedBy,
		]) {
			expect(carried.photo).toEqual(photo);
		}
		const [seen] = await world.t.query(api.catalog.listed, {});
		expect(Object.keys(seen).sort()).toEqual(["category", "isOnLoan", "name"]);
	});
});

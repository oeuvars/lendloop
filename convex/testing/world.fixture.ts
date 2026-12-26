import { register as registerRateLimiter } from "@convex-dev/rate-limiter/test";
import { convexTest } from "convex-test";
import { expect, vi, type Mock } from "vitest";
import { COMMUNITY } from "../../shared/constants";
import type {
	ErrorCode,
	LoanStatus,
	NotificationKind,
	Role,
	StoredPhoto,
} from "../../shared/types";
import { api } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import { DURATION } from "../constants";
import schema from "../schema";
import { TEST_WORLD } from "./constants";
import type { Convex, Member, PublicFunction } from "./types";

/** Asserts that a call was refused with this error code. */
export async function expectRefusal(promise: Promise<unknown>, code: ErrorCode): Promise<void> {
	await expect(promise).rejects.toHaveProperty("data", { code });
}

/** Every function a client can call, read from the registered modules themselves. */
export async function publicFunctions(): Promise<PublicFunction[]> {
	const modules = import.meta.glob(["../*.ts", "!../*.test.ts", "!../*.config.ts"]);
	const found: PublicFunction[] = [];
	for (const [path, load] of Object.entries(modules)) {
		const exported = (await load()) ?? {};
		const moduleName = path.slice("../".length, -".ts".length);
		for (const [name, value] of Object.entries(exported)) {
			const registered: unknown = value;
			if (typeof registered !== "function" || !("isPublic" in registered)) continue;
			found.push({ name: `${moduleName}:${name}`, isMutation: "isMutation" in registered });
		}
	}
	return found.sort((first, second) => first.name.localeCompare(second.name));
}

/**
 * A fresh deployment with a frozen clock, signed-in neighbors and no network.
 * Make one per test and call `end` afterwards.
 */
export class World {
	readonly t: Convex;
	/** Stands in for every outgoing request. Answers 202 until a test says otherwise. */
	readonly fetch: Mock<typeof globalThis.fetch>;
	private joined = 0;

	private constructor({ t, fetch }: { t: Convex; fetch: Mock<typeof globalThis.fetch> }) {
		this.t = t;
		this.fetch = fetch;
	}

	static async make({ now = TEST_WORLD.NOW }: { now?: string } = {}): Promise<World> {
		vi.useFakeTimers();
		vi.setSystemTime(new Date(now));
		for (const [name, value] of Object.entries(TEST_WORLD.ENV)) vi.stubEnv(name, value);
		vi.stubEnv("N8N_TO_CONVEX_SECRET_PREVIOUS", undefined);
		// Pictures are off unless a test turns them on.
		for (const name of Object.keys(TEST_WORLD.PHOTOS)) vi.stubEnv(name, undefined);
		const fetch = vi.fn<typeof globalThis.fetch>(
			async () => new Response(null, { status: 202 }),
		);
		vi.stubGlobal("fetch", fetch);

		const t = convexTest(schema, import.meta.glob("../**/*.*s"));
		registerRateLimiter(t, "rateLimiter");
		return new World({ t, fetch });
	}

	/** Gives the deployment the two settings of the photos service. */
	servePhotos(): void {
		for (const [name, value] of Object.entries(TEST_WORLD.PHOTOS)) vi.stubEnv(name, value);
	}

	/**
	 * Reserves as this member and answers as the photos service would once both files are
	 * stored. Needs `servePhotos`.
	 */
	async storePhoto(
		member: Member,
		{ toolId, width = 800, height = 600 }: { toolId?: Id<"tools">; width?: number; height?: number } = {},
	): Promise<StoredPhoto> {
		const { address } = await member.client.mutation(api.photos.reserve, { toolId });
		const key = address.slice(address.lastIndexOf("/") + 1);
		const receipt = await this.sign({
			message: `stored.${key}.${width}x${height}`,
			secret: TEST_WORLD.PHOTOS.PHOTOS_SECRET,
		});
		return { key, width, height, receipt };
	}

	/** Oldest first. */
	async photos(): Promise<Doc<"photos">[]> {
		return await this.t.run(async (ctx) => ctx.db.query("photos").collect());
	}

	/** The community date this many days from today. */
	day(offset: number): string {
		const parts = new Intl.DateTimeFormat("en-US", {
			timeZone: COMMUNITY.TIME_ZONE,
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
		}).formatToParts(Date.now() + offset * DURATION.DAY_MS);
		const { year, month, day } = Object.fromEntries(parts.map((part) => [part.type, part.value]));
		return `${year}-${month}-${day}`;
	}

	/** Signs a new neighbor in through `users.ensure`, then sets what only an admin or the CLI can. */
	async join({
		firstName,
		role = "user",
		isTrustedLender = false,
		email: address,
	}: {
		firstName: string;
		role?: Role;
		isTrustedLender?: boolean;
		email?: string;
	}): Promise<Member> {
		this.joined += 1;
		const email = address ?? `${firstName.toLowerCase()}.${this.joined}@example.com`;
		const tokenIdentifier = `${TEST_WORLD.ISSUER}|${this.joined}`;
		const client = this.t.withIdentity({
			tokenIdentifier,
			issuer: TEST_WORLD.ISSUER,
			subject: String(this.joined),
			email,
			givenName: firstName,
			familyName: TEST_WORLD.FAMILY_NAME,
		});
		await client.mutation(api.users.ensure, {});
		const userId = await this.t.run(async (ctx) => {
			const user = await ctx.db
				.query("users")
				.withIndex("by_token", (q) => q.eq("tokenIdentifier", tokenIdentifier))
				.unique();
			if (!user) throw new Error("users.ensure created no row");
			await ctx.db.patch(user._id, { role, isTrustedLender });
			return user._id;
		});
		return { userId, email, client };
	}

	/** Inserts a listed tool. */
	async list(
		owner: Member,
		overrides: Partial<Omit<Doc<"tools">, "_id" | "_creationTime" | "ownerId">> = {},
	): Promise<Id<"tools">> {
		return await this.t.run(async (ctx) =>
			ctx.db.insert("tools", {
				ownerId: owner.userId,
				name: "Cordless drill",
				category: "power-tools",
				condition: "good",
				description: "",
				isListed: true,
				...overrides,
			}),
		);
	}

	/** Inserts a loan row as it would stand in this status. No notification is written. */
	async lend({
		toolId,
		lender,
		borrower,
		startsIn,
		endsIn,
		status = "approved",
	}: {
		toolId: Id<"tools">;
		lender: Member;
		borrower: Member;
		startsIn: number;
		endsIn: number;
		status?: LoanStatus;
	}): Promise<Id<"loans">> {
		const startDate = this.day(startsIn);
		const endDate = this.day(endsIn);
		const now = Date.now();
		const wasDecided = status === "approved" || status === "declined" || status === "returned";
		return await this.t.run(async (ctx) =>
			ctx.db.insert("loans", {
				toolId,
				lenderId: lender.userId,
				borrowerId: borrower.userId,
				startDate,
				endDate,
				status,
				requestedAt: now,
				decidedAt: wasDecided ? now : undefined,
				returnedAt: status === "returned" ? now : undefined,
			}),
		);
	}

	async loan(loanId: Id<"loans">): Promise<Doc<"loans">> {
		const loan = await this.t.run(async (ctx) => ctx.db.get(loanId));
		if (!loan) throw new Error(`No loan ${loanId}`);
		return loan;
	}

	async tool(toolId: Id<"tools">): Promise<Doc<"tools">> {
		const tool = await this.t.run(async (ctx) => ctx.db.get(toolId));
		if (!tool) throw new Error(`No tool ${toolId}`);
		return tool;
	}

	/** Oldest first. */
	async notifications(loanId: Id<"loans">): Promise<Doc<"notifications">[]> {
		return await this.t.run(async (ctx) =>
			ctx.db
				.query("notifications")
				.withIndex("by_loan", (q) => q.eq("loanId", loanId))
				.collect(),
		);
	}

	/**
	 * Inserts an outbox row. Without a `key` it gets one in the real format, and
	 * a reminder is dated today.
	 */
	async notify({
		kind = "loan.approved",
		key,
		attempts = 0,
		...fields
	}: Pick<Doc<"notifications">, "loanId" | "recipientId" | "status"> &
		Partial<
			Omit<Doc<"notifications">, "_id" | "_creationTime" | "loanId" | "recipientId" | "status">
		> & { kind?: NotificationKind }): Promise<Doc<"notifications">> {
		const isReminder = kind === "loan.overdue";
		const reminderKey = `reminder:${fields.loanId}:${this.day(0)}`;
		return await this.t.run(async (ctx) => {
			const notificationId = await ctx.db.insert("notifications", {
				...fields,
				kind,
				attempts,
				key: key ?? (isReminder ? reminderKey : ""),
			});
			if (key === undefined && !isReminder) {
				await ctx.db.patch(notificationId, { key: `event:${notificationId}` });
			}
			const row = await ctx.db.get(notificationId);
			if (!row) throw new Error("The notification was not written");
			return row;
		});
	}

	/**
	 * Calls an HTTP action signed the way n8n signs. A string body is sent as it
	 * is, anything else as JSON. `at` is the signing time in epoch milliseconds,
	 * and `headers` replace the signed ones by name.
	 */
	async request({
		path,
		method,
		body,
		secret = TEST_WORLD.ENV.N8N_TO_CONVEX_SECRET,
		at = Date.now(),
		headers = {},
	}: {
		path: string;
		method: "GET" | "POST";
		body?: unknown;
		secret?: string;
		at?: number;
		headers?: Record<string, string>;
	}): Promise<Response> {
		const text =
			typeof body === "string" ? body : body === undefined ? "" : JSON.stringify(body);
		const timestamp = String(Math.floor(at / DURATION.SECOND_MS));
		const signature = await this.sign({
			message: `${timestamp}.${method}.${path}.${text}`,
			secret,
		});
		return await this.t.fetch(path, {
			method,
			headers: {
				[TEST_WORLD.TIMESTAMP_HEADER]: timestamp,
				[TEST_WORLD.SIGNATURE_HEADER]: signature,
				...headers,
			},
			body: method === "GET" ? undefined : text,
		});
	}

	/** Moves the fake clock, then lets every scheduled function that is due finish. */
	async advance(milliseconds: number): Promise<void> {
		await vi.advanceTimersByTimeAsync(milliseconds);
		for (let round = 0; round < TEST_WORLD.DRAIN_ROUNDS; round++) {
			await this.t.finishInProgressScheduledFunctions();
			// A function scheduled with no delay needs one more tick to start.
			await vi.advanceTimersByTimeAsync(1);
		}
		await this.t.finishInProgressScheduledFunctions();
	}

	end(): void {
		vi.useRealTimers();
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	}

	/** Written apart from the production signer, so the two check each other. */
	private async sign({ message, secret }: { message: string; secret: string }): Promise<string> {
		const encoder = new TextEncoder();
		const key = await crypto.subtle.importKey(
			"raw",
			encoder.encode(secret),
			{ name: "HMAC", hash: "SHA-256" },
			false,
			["sign"],
		);
		const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
		const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0"));
		return `v1=${hex.join("")}`;
	}
}

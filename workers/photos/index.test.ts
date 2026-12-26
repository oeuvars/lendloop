import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { PHOTO } from "../../shared/constants";
import worker from ".";
import { MemoryBucket } from "./testing/bucket.fixture";
import { WORKER_TEST } from "./testing/constants";
import {
	ascii,
	chunk,
	extendedHeader,
	jfif,
	jpegFile,
	frame,
	huffmanTable,
	lossyImage,
	plainJpeg,
	plainWebp,
	quantizationTable,
	scan,
	segment,
	webpFile,
} from "./testing/images.fixture";

const { KEY, OTHER_KEY, ORIGIN, SECRET } = WORKER_TEST;
const path = `/photos/${KEY}`;
const large = plainJpeg({ width: 800, height: 600 });
const small = plainWebp({ width: 256, height: 256 });

let bucket: MemoryBucket;
let log: Mock<typeof console.log>;

beforeEach(() => {
	// Only the clock: streams need their real timers.
	vi.useFakeTimers({ toFake: ["Date"] });
	vi.setSystemTime(new Date(WORKER_TEST.NOW));
	bucket = new MemoryBucket();
	log = vi.fn<typeof console.log>();
	vi.spyOn(console, "log").mockImplementation(log);
});

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

/** Written apart from the production signer, so the two check each other. */
async function hmac(message: string, secret: string = SECRET): Promise<string> {
	const encoder = new TextEncoder();
	const key = await crypto.subtle.importKey(
		"raw",
		encoder.encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
	return `v1=${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

/** The headers Convex would hand out. `age` is how long ago it signed, in seconds. */
async function ticket({
	method = "PUT",
	signedPath = path,
	secret,
	age = 0,
}: {
	method?: string;
	signedPath?: string;
	secret?: string;
	age?: number;
} = {}): Promise<Record<string, string>> {
	const timestamp = Math.floor(Date.now() / 1000) - age;
	return {
		[WORKER_TEST.TIMESTAMP_HEADER]: String(timestamp),
		[WORKER_TEST.SIGNATURE_HEADER]: await hmac(`${timestamp}.${method}.${signedPath}`, secret),
	};
}

function formOf(parts: Record<string, Uint8Array<ArrayBuffer> | string>): FormData {
	const form = new FormData();
	for (const [name, value] of Object.entries(parts)) {
		if (typeof value === "string") form.set(name, value);
		// The stated type and name lie on purpose: only the bytes count.
		else form.set(name, new Blob([value], { type: "image/png" }), "holiday.png");
	}
	return form;
}

async function upload({
	form = formOf({ large, small }),
	headers,
}: {
	form?: FormData;
	headers?: Record<string, string>;
} = {}): Promise<Request> {
	const encoded = new Response(form);
	const body = await encoded.arrayBuffer();
	return new Request(`${ORIGIN}${path}`, {
		method: "PUT",
		headers: {
			...(headers ?? (await ticket())),
			"Content-Type": encoded.headers.get("Content-Type") ?? "",
			"Content-Length": String(body.byteLength),
		},
		body,
	});
}

function send(request: Request): Promise<Response> {
	return worker.fetch(request, { PHOTOS: bucket, PHOTOS_SECRET: SECRET });
}

function call(method: string, target: string, headers: Record<string, string> = {}) {
	return send(new Request(`${ORIGIN}${target}`, { method, headers }));
}

function logged(): unknown[] {
	return log.mock.calls.map(([line]) => JSON.parse(String(line)));
}

async function expectRefused(response: Response, status: number): Promise<void> {
	expect(response.status).toBe(status);
	expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
	expect(await response.text()).toBe("");
	expect(bucket.objects.size).toBe(0);
}

describe("an upload", () => {
	it("stores both files by what their bytes say and answers with a receipt", async () => {
		const response = await send(await upload());

		expect(response.status).toBe(201);
		expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
		expect(await response.json()).toEqual({
			key: KEY,
			width: 800,
			height: 600,
			receipt: await hmac(`stored.${KEY}.800x600`),
		});
		expect(bucket.bytesOf(`${KEY}/large`)).toEqual(Array.from(large));
		expect(bucket.bytesOf(`${KEY}/small`)).toEqual(Array.from(small));
		expect(bucket.objects.get(`${KEY}/large`)?.contentType).toBe("image/jpeg");
		expect(bucket.objects.get(`${KEY}/small`)?.contentType).toBe("image/webp");
	});

	it("stores neither file's metadata", async () => {
		const size = { width: 100, height: 100 };
		const form = formOf({
			large: jpegFile(
				jfif(),
				segment(0xe1, ascii("Exif\0\0 52.1 4.3")),
				quantizationTable(),
				frame(size),
				huffmanTable(),
				scan(),
			),
			small: webpFile(
				extendedHeader({ ...size, flags: 0x08 }),
				lossyImage(size),
				chunk("EXIF", ascii("52.1 4.3")),
			),
		});

		expect((await send(await upload({ form }))).status).toBe(201);

		expect(bucket.bytesOf(`${KEY}/large`)).toEqual(Array.from(plainJpeg(size)));
		expect(bucket.bytesOf(`${KEY}/small`)).toEqual(
			Array.from(webpFile(extendedHeader({ ...size, flags: 0 }), lossyImage(size))),
		);
	});

	it("takes edges at their limits", async () => {
		const form = formOf({
			large: plainJpeg({ width: 1200, height: 1200 }),
			small: plainJpeg({ width: 256, height: 1 }),
		});

		expect((await send(await upload({ form }))).status).toBe(201);
	});

	it("never overwrites", async () => {
		await send(await upload());
		const before = bucket.bytesOf(`${KEY}/large`);
		const form = formOf({ large: plainJpeg({ width: 5, height: 5 }), small });

		const response = await send(await upload({ form }));

		expect(response.status).toBe(409);
		expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
		expect(bucket.bytesOf(`${KEY}/large`)).toEqual(before);
	});

	it.each(["large", "small"])("answers 409 when only the %s name is taken", async (part) => {
		await bucket.put(`${KEY}/${part}`, large, {
			onlyIf: new Headers(),
			httpMetadata: { contentType: "image/jpeg" },
		});

		expect((await send(await upload())).status).toBe(409);
	});

	it("ends both writes before it says that one failed", async () => {
		const write = bucket.put.bind(bucket);
		vi.spyOn(bucket, "put").mockImplementation(async (name, value, options) => {
			if (name.endsWith("/large")) throw new Error("the bucket's own words");
			// Still under way when the other write has failed.
			await new Promise((resolve) => setTimeout(resolve, 20));
			return write(name, value, options);
		});

		const response = await send(await upload());

		expect(response.status).toBe(500);
		expect(Array.from(bucket.objects.keys())).toEqual([`${KEY}/small`]);
	});

	it.each([
		["no ticket", async () => ({})],
		["another secret", () => ticket({ secret: "not the secret" })],
		["a ticket for another key", () => ticket({ signedPath: `/photos/${OTHER_KEY}` })],
		["a ticket for a delete", () => ticket({ method: "DELETE" })],
		["a ticket signed 301 seconds ago", () => ticket({ age: 301 })],
		["a ticket signed 301 seconds ahead", () => ticket({ age: -301 })],
	])("is refused with %s", async (_, headers: () => Promise<Record<string, string>>) => {
		await expectRefused(await send(await upload({ headers: await headers() })), 401);
	});

	it("is refused when the ticket ends while the body arrives", async () => {
		const form = formOf({ large, small });
		const request = await upload({ form });
		vi.spyOn(request, "formData").mockImplementation(async () => {
			vi.setSystemTime(Date.now() + 301_000);
			return form;
		});

		await expectRefused(await send(request), 401);
	});

	it("is refused without a length", async () => {
		const request = await upload();
		request.headers.delete("Content-Length");

		await expectRefused(await send(request), 411);
		expect(request.bodyUsed).toBe(false);
	});

	it("is refused over the limit before a byte is read", async () => {
		const request = await upload();
		request.headers.set("Content-Length", String(3 * 1024 * 1024));

		await expectRefused(await send(request), 413);
		expect(request.bodyUsed).toBe(false);
	});

	it("is refused when the body is no form", async () => {
		const request = await upload();
		request.headers.set("Content-Type", "application/json");

		await expectRefused(await send(request), 400);
	});

	it.each([
		["no large file", { small }, 400],
		["no small file", { large }, 400],
		["text for a file", { large, small: "picture" }, 400],
		["a large file over 2 MB", { large: new Uint8Array(PHOTO.LARGE_MAX_BYTES + 1), small }, 413],
		["a small file over 200 KB", { large, small: new Uint8Array(PHOTO.SMALL_MAX_BYTES + 1) }, 413],
		["a file that is no image", { large: new Uint8Array(ascii("GIF89a")), small }, 415],
		[
			"an animation",
			{ large: webpFile(chunk("ANIM", [0, 0, 0, 0, 0, 0])), small },
			415,
		],
		["a file cut short", { large: large.slice(0, -2), small }, 400],
		["a large picture too wide", { large: plainJpeg({ width: 1201, height: 10 }), small }, 413],
		["a large picture too tall", { large: plainJpeg({ width: 10, height: 1201 }), small }, 413],
		["a small picture too wide", { large, small: plainWebp({ width: 257, height: 256 }) }, 413],
		["a small picture too tall", { large, small: plainWebp({ width: 256, height: 257 }) }, 413],
	] as const)("is refused with %s", async (_, parts, status) => {
		await expectRefused(await send(await upload({ form: formOf(parts) })), status);
	});

	it("says nothing of an error inside", async () => {
		vi.spyOn(bucket, "put").mockRejectedValue(new Error("the bucket's own words"));

		await expectRefused(await send(await upload()), 500);
		expect(logged()).toEqual([{ event: "upload", code: "failed", status: 500 }]);
	});

	it("may be asked about from any origin", async () => {
		const response = await call("OPTIONS", path);

		expect(response.status).toBe(204);
		expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
		expect(response.headers.get("Access-Control-Allow-Methods")).toBe("PUT");
		expect(response.headers.get("Access-Control-Allow-Headers")).toBe(
			"X-LendLoop-Timestamp, X-LendLoop-Signature",
		);
	});
});

describe("a picture", () => {
	beforeEach(async () => {
		await send(await upload());
	});

	it.each([
		["large", large, "image/jpeg"],
		["small", small, "image/webp"],
	])("serves the %s file with its headers", async (part, bytes, type) => {
		const response = await call("GET", `${path}/${part}`);

		expect(response.status).toBe(200);
		expect(Array.from(new Uint8Array(await response.arrayBuffer()))).toEqual(Array.from(bytes));
		expect(Object.fromEntries(response.headers)).toMatchObject({
			"content-type": type,
			"cache-control": "private, max-age=86400",
			"x-content-type-options": "nosniff",
			"content-security-policy": "default-src 'none'; sandbox",
			"x-robots-tag": "noindex",
		});
		expect(response.headers.get("ETag")).toMatch(/^".+"$/);
	});

	it("answers 304 to a browser that holds it", async () => {
		const tag = (await call("GET", `${path}/large`)).headers.get("ETag") ?? "";

		for (const condition of [tag, `W/${tag}`, `"other", ${tag}`, "*"]) {
			const response = await call("GET", `${path}/large`, { "If-None-Match": condition });
			expect(response.status).toBe(304);
			expect(await response.text()).toBe("");
			expect(response.headers.get("ETag")).toBe(tag);
		}
		const changed = await call("GET", `${path}/large`, { "If-None-Match": '"other"' });
		expect(changed.status).toBe(200);
	});

	it("is not there under another key", async () => {
		const response = await call("GET", `/photos/${OTHER_KEY}/large`);

		expect(response.status).toBe(404);
		expect(response.headers.get("Cache-Control")).toBe("no-store");
	});

	it("is deleted by a signed request, also when it is gone already", async () => {
		const remove = async () =>
			call("DELETE", path, await ticket({ method: "DELETE" }));

		expect((await remove()).status).toBe(204);
		expect(bucket.objects.size).toBe(0);
		expect((await remove()).status).toBe(204);
		expect((await call("GET", `${path}/large`)).status).toBe(404);
	});

	it.each([
		["no signature", async () => ({})],
		["an upload's ticket", () => ticket({ method: "PUT" })],
		["an old signature", () => ticket({ method: "DELETE", age: 301 })],
	])("is not deleted with %s", async (_, headers: () => Promise<Record<string, string>>) => {
		expect((await call("DELETE", path, await headers())).status).toBe(401);
		expect(bucket.objects.size).toBe(2);
	});

	it("logs one line for an upload, a delete and a refusal, with no key in it", async () => {
		await call("GET", `${path}/large`);
		await call("DELETE", path, await ticket({ method: "DELETE" }));
		await call("DELETE", path);

		expect(logged()).toEqual([
			{ event: "upload", code: "stored", status: 201 },
			{ event: "delete", code: "deleted", status: 204 },
			{ event: "delete", code: "ticket-refused", status: 401 },
		]);
		expect(JSON.stringify(log.mock.calls)).not.toContain(KEY);
	});
});

describe("anything else", () => {
	it.each([
		"/photos",
		"/photos/",
		"/photos/abc",
		`/photos/${KEY.toUpperCase()}`,
		`/photos/${KEY}/`,
		`/photos/${KEY}/medium`,
		`/photos/${KEY}/large/more`,
		`/pictures/${KEY}`,
	])("finds nothing at %s", async (target) => {
		expect((await call("GET", target)).status).toBe(404);
	});

	it.each([
		["GET", path, "PUT, DELETE, OPTIONS"],
		["POST", path, "PUT, DELETE, OPTIONS"],
		["DELETE", `${path}/large`, "GET"],
		["PUT", `${path}/small`, "GET"],
		["HEAD", `${path}/small`, "GET"],
	])("does not take %s at %s", async (method, target, allowed) => {
		const response = await call(method, target);

		expect(response.status).toBe(405);
		expect(response.headers.get("Allow")).toBe(allowed);
	});
});

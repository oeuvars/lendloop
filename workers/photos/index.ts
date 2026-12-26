import {
	PICTURE_HEADERS,
	PREFLIGHT_HEADERS,
	REFUSALS,
	ROUTES,
	UPLOAD_CORS_HEADERS,
} from "./constants";
import { Refusal } from "./refusal";
import { Signatures } from "./signatures";
import { PhotoStore } from "./store";
import type { PhotoBucket, PhotosEnvironment } from "./types";
import { Uploads } from "./uploads";

/**
 * The photos service: stores a picture for whoever holds a ticket Convex signed, serves it,
 * and deletes it when Convex says so. It decides nothing about people.
 */
export class PhotosWorker {
	private readonly signatures: Signatures;
	private readonly store: PhotoStore;
	private readonly uploads: Uploads;

	constructor({ bucket, secret }: { bucket: PhotoBucket; secret: string }) {
		this.signatures = new Signatures({ secret });
		this.store = new PhotoStore({ bucket });
		this.uploads = new Uploads({ signatures: this.signatures, store: this.store });
	}

	async handle(request: Request): Promise<Response> {
		try {
			return await this.route(request);
		} catch (thrown) {
			// What went wrong inside is nobody's to read, in the answer or in the log.
			const { code, status } =
				thrown instanceof Refusal ? thrown : { code: "failed", status: 500 };
			this.log({ request, code, status });
			return new Response(null, { status, headers: this.refusalHeaders({ request, status }) });
		}
	}

	private async route(request: Request): Promise<Response> {
		const match = ROUTES.PICTURE.exec(new URL(request.url).pathname);
		if (!match) throw new Refusal(REFUSALS.NOT_FOUND);
		const [, key, part] = match;
		if (part) {
			if (request.method !== "GET") throw new Refusal(REFUSALS.METHOD_NOT_ALLOWED);
			return this.show(request, { name: `${key}/${part}` });
		}
		if (request.method === "PUT") {
			const stored = await this.uploads.accept(request, { key });
			this.log({ request, code: "stored", status: 201 });
			return Response.json(stored, { status: 201, headers: UPLOAD_CORS_HEADERS });
		}
		if (request.method === "DELETE") {
			await this.signatures.verify(request);
			await this.store.remove(key);
			this.log({ request, code: "deleted", status: 204 });
			return new Response(null, { status: 204 });
		}
		if (request.method === "OPTIONS") {
			return new Response(null, { status: 204, headers: PREFLIGHT_HEADERS });
		}
		throw new Refusal(REFUSALS.METHOD_NOT_ALLOWED);
	}

	/** One file of a picture, or word that the browser's copy still holds. */
	private async show(request: Request, { name }: { name: string }): Promise<Response> {
		const picture = await this.store.read(name);
		if (!picture) throw new Refusal(REFUSALS.NOT_FOUND);
		const headers = new Headers({ ...PICTURE_HEADERS, ETag: picture.httpEtag });
		if (this.isHeld(picture.httpEtag, request.headers.get("If-None-Match"))) {
			await picture.body.cancel();
			return new Response(null, { status: 304, headers });
		}
		headers.set("Content-Type", picture.httpMetadata?.contentType ?? "application/octet-stream");
		return new Response(picture.body, { headers });
	}

	/** True when `If-None-Match` names this entity tag, compared weakly. */
	private isHeld(entityTag: string, condition: string | null): boolean {
		return (condition?.split(",") ?? [])
			.map((candidate) => candidate.trim().replace(/^W\//, ""))
			.some((candidate) => candidate === "*" || candidate === entityTag);
	}

	private refusalHeaders({ request, status }: { request: Request; status: number }): Headers {
		// Nothing turned down is kept: the picture may be there a moment later.
		const headers = new Headers({ "Cache-Control": "no-store" });
		if (status === REFUSALS.METHOD_NOT_ALLOWED.status) {
			const [, , part] = ROUTES.PICTURE.exec(new URL(request.url).pathname) ?? [];
			headers.set("Allow", part ? "GET" : "PUT, DELETE, OPTIONS");
		}
		// The page that uploads has to be able to read why it was turned down.
		if (request.method === "PUT") {
			for (const [name, value] of Object.entries(UPLOAD_CORS_HEADERS)) headers.set(name, value);
		}
		return headers;
	}

	/** Closed words and the status only: never a key, a header or an address. */
	private log({ request, code, status }: { request: Request; code: string; status: number }): void {
		const event =
			request.method === "PUT" ? "upload" : request.method === "DELETE" ? "delete" : "request";
		console.log(JSON.stringify({ event, code, status }));
	}
}

/** What Cloudflare calls. The bindings are read here and nowhere else. */
const worker = {
	async fetch(request: Request, environment: PhotosEnvironment): Promise<Response> {
		return new PhotosWorker({
			bucket: environment.PHOTOS,
			secret: environment.PHOTOS_SECRET,
		}).handle(request);
	},
};

export default worker;

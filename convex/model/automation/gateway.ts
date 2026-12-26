import type { Validator } from "convex/values";
import { validate } from "convex-helpers/validators";
import { SIGNATURE } from "../../../shared/constants";
import { Signer } from "../../../shared/signer";
import { internal } from "../../_generated/api";
import type { Id } from "../../_generated/dataModel";
import type { ActionCtx } from "../../_generated/server";
import { DISPATCH_POLICY } from "../../constants";
import { logAutomation } from "../../lib/log";
import type {
	ClaimResponse,
	DispatchOutcome,
	DispatchReservation,
	MessageDraft,
	ReminderDraft,
	SettleResult,
} from "./types";
import { claimRequest, failureRequest, resultRequest } from "./validators";

/**
 * The action side of the automation: everything that crosses the network to or
 * from n8n. It has no database and reaches it only through internal functions.
 */
export class Gateway {
	private readonly ctx: ActionCtx;
	private readonly signer = new Signer();

	constructor({ ctx }: { ctx: ActionCtx }) {
		this.ctx = ctx;
	}

	/** Pushes one loan event to n8n, if the outbox lets it. */
	async dispatch(notificationId: Id<"notifications">): Promise<null> {
		const reservation: DispatchReservation | null = await this.ctx.runMutation(
			internal.automation.beginDispatch,
			{ notificationId },
		);
		if (!reservation) return null;
		const outcome = await this.post(reservation.draft);
		await this.ctx.runMutation(internal.automation.settleDispatch, {
			notificationId,
			attempt: reservation.attempt,
			outcome,
		});
		return null;
	}

	async overdue(request: Request): Promise<Response> {
		if ((await this.authenticate(request)) === null) return this.empty(401);
		// Checked before the fetch is recorded, so a broken setup cannot look healthy.
		const appUrl = process.env.APP_BASE_URL;
		if (!appUrl) {
			logAutomation({ event: "overdue", code: "missing-app-base-url" });
			return this.empty(500);
		}
		const drafts: ReminderDraft[] = await this.ctx.runMutation(internal.automation.overdue, {});
		return this.json({
			asOf: new Date().toISOString(),
			loans: drafts.map((draft) => this.message({ draft, appUrl })),
		});
	}

	async claim(request: Request): Promise<Response> {
		const body = await this.receive(request, claimRequest);
		if (body instanceof Response) return body;
		const response: ClaimResponse = await this.ctx.runMutation(internal.automation.claim, body);
		return this.json(response);
	}

	async result(request: Request): Promise<Response> {
		const body = await this.receive(request, resultRequest);
		if (body instanceof Response) return body;
		const settled: SettleResult = await this.ctx.runMutation(internal.automation.settle, body);
		return this.empty(settled === "unknown-key" ? 404 : 200);
	}

	async failure(request: Request): Promise<Response> {
		const body = await this.receive(request, failureRequest);
		if (body instanceof Response) return body;
		await this.ctx.runMutation(internal.automation.reportFailure, body);
		return this.empty(200);
	}

	/** The raw body of a signed, fresh request, or null. */
	private async authenticate(request: Request): Promise<string | null> {
		const body = await request.text();
		const { pathname, search } = new URL(request.url);
		const timestamp = request.headers.get(SIGNATURE.TIMESTAMP_HEADER);
		const isSigned =
			this.signer.isFresh(timestamp) &&
			(await this.signer.verify({
				message: `${timestamp}.${request.method}.${pathname}${search}.${body}`,
				signature: request.headers.get(SIGNATURE.HEADER),
				secrets: [
					process.env.N8N_TO_CONVEX_SECRET,
					process.env.N8N_TO_CONVEX_SECRET_PREVIOUS,
				],
			}));
		if (isSigned) return body;
		logAutomation({ event: "signature-rejected", path: pathname, code: "UNAUTHENTICATED" });
		return null;
	}

	/**
	 * Verifies, then parses, then validates. An empty execution id is refused as
	 * malformed: claims that shared it could settle one another's rows.
	 */
	private async receive<Body extends { executionId: string }>(
		request: Request,
		validator: Validator<Body, "required", string>,
	): Promise<Body | Response> {
		const text = await this.authenticate(request);
		if (text === null) return this.empty(401);
		let body: unknown;
		try {
			body = JSON.parse(text);
		} catch {
			return this.empty(400);
		}
		if (!validate(validator, body) || body.executionId === "") return this.empty(400);
		return body;
	}

	/** One signed POST. A missing setting uses up the attempt, so it ends up visible. */
	private async post(draft: MessageDraft): Promise<DispatchOutcome> {
		const webhookUrl = process.env.N8N_LOAN_EVENTS_WEBHOOK_URL;
		const secret = process.env.CONVEX_TO_N8N_SECRET;
		const appUrl = process.env.APP_BASE_URL;
		if (!webhookUrl || !secret || !appUrl) {
			const missing = Object.entries({
				N8N_LOAN_EVENTS_WEBHOOK_URL: webhookUrl,
				CONVEX_TO_N8N_SECRET: secret,
				APP_BASE_URL: appUrl,
			})
				.filter(([, value]) => !value)
				.map(([name]) => name);
			return { status: "refused", reason: `Missing environment variable ${missing.join(", ")}` };
		}
		const abort = new AbortController();
		const timeout = setTimeout(() => abort.abort(), DISPATCH_POLICY.REQUEST_TIMEOUT_MS);
		try {
			// Serialized once, so the bytes signed are the bytes sent.
			const body = JSON.stringify(this.message({ draft, appUrl }));
			const { ok, status } = await fetch(webhookUrl, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					[SIGNATURE.HEADER]: await this.signer.sign({ message: body, secret }),
				},
				body,
				signal: abort.signal,
			});
			if (ok) return { status: "accepted" };
			const isFinal =
				status >= 400 &&
				status < 500 &&
				!DISPATCH_POLICY.RETRYABLE_CLIENT_ERRORS.includes(status);
			return { status: isFinal ? "rejected" : "refused", reason: `n8n answered ${status}` };
		} catch {
			// The error's own text is dropped. It is not ours to vouch for.
			return {
				status: "refused",
				reason: abort.signal.aborted
					? "n8n did not answer in time"
					: "n8n could not be reached",
			};
		} finally {
			clearTimeout(timeout);
		}
	}

	/** The draft as it goes to n8n, stamped with its sending time and its link. */
	private message<Draft extends MessageDraft>({
		draft,
		appUrl,
	}: {
		draft: Draft;
		appUrl: string;
	}): Omit<Draft, "path"> & { sentAt: string; link: string } {
		const { path, ...fields } = draft;
		return {
			...fields,
			sentAt: new Date().toISOString(),
			link: `${appUrl.replace(/\/+$/, "")}${path}`,
		};
	}

	private empty(status: number): Response {
		return new Response(null, { status });
	}

	private json(body: unknown): Response {
		return new Response(JSON.stringify(body), {
			headers: { "Content-Type": "application/json" },
		});
	}
}

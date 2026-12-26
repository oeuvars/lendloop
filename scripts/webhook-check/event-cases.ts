import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { WEBHOOK_CHECK } from "./constants.ts";
import type { EventCase, SigningPair } from "./types.ts";

/** Builds the deliveries, signing exactly the bytes each one sends. */
export class EventCases {
	private readonly secret: string;
	private readonly previousSecret: string;

	/** A blank previous secret means no rotation is under way. */
	constructor({ secret, previousSecret }: SigningPair) {
		this.secret = secret;
		this.previousSecret = previousSecret;
	}

	make(): EventCase[] {
		const { ACCEPTED, REFUSED, STALE_SECONDS } = WEBHOOK_CHECK;
		const fresh = () => this.event({ ageSeconds: 0 });
		const signed = (name: string, body: Uint8Array<ArrayBuffer>, expectedStatus: number = REFUSED) => ({
			name,
			expectedStatus,
			headers: this.headers(body),
			body,
		});
		const untampered = fresh();

		return [
			signed("signed and fresh", fresh(), ACCEPTED),
			...(this.previousSecret
				? [
						{
							name: "signed with the previous secret",
							expectedStatus: ACCEPTED,
							...this.signedWith(this.previousSecret, fresh()),
						},
					]
				: []),
			{
				name: "unsigned",
				expectedStatus: REFUSED,
				headers: { "Content-Type": "application/json" },
				body: fresh(),
			},
			{
				name: "signed with a wrong secret",
				expectedStatus: REFUSED,
				...this.signedWith(randomBytes(32).toString("hex"), fresh()),
			},
			{
				name: "body changed after signing",
				expectedStatus: REFUSED,
				headers: this.headers(untampered),
				body: Buffer.from(Buffer.from(untampered).toString().replace("Cordless drill", "Cordless saw")),
			},
			signed(`sentAt ${STALE_SECONDS} seconds old`, this.event({ ageSeconds: STALE_SECONDS })),
			signed(`sentAt ${STALE_SECONDS} seconds ahead`, this.event({ ageSeconds: -STALE_SECONDS })),
			signed("sentAt missing", this.event({})),
			signed("empty body", Buffer.alloc(0)),
			this.smuggled(),
		];
	}

	/**
	 * A replay of validly signed stale bytes as the file `data`, the name the workflow
	 * verifies, next to forged form fields that claim to be fresh.
	 */
	private smuggled(): EventCase {
		const stale = this.event({ ageSeconds: WEBHOOK_CHECK.STALE_SECONDS });
		const form = new FormData();
		form.set("data", new Blob([stale], { type: "application/json" }), "event.json");
		for (const [field, value] of Object.entries(this.fields({ ageSeconds: 0 }))) {
			form.set(field, typeof value === "string" ? value : JSON.stringify(value));
		}
		const { [WEBHOOK_CHECK.SIGNATURE_HEADER]: signature } = this.headers(stale);
		return {
			name: "multipart replay with forged fields",
			expectedStatus: WEBHOOK_CHECK.REFUSED,
			headers: { [WEBHOOK_CHECK.SIGNATURE_HEADER]: signature },
			body: form,
		};
	}

	private signedWith(secret: string, body: Uint8Array<ArrayBuffer>) {
		const digest = createHmac("sha256", secret).update(body).digest("hex");
		return {
			headers: {
				"Content-Type": "application/json",
				[WEBHOOK_CHECK.SIGNATURE_HEADER]: `${WEBHOOK_CHECK.SIGNATURE_VERSION}=${digest}`,
			},
			body,
		};
	}

	private headers(body: Uint8Array<ArrayBuffer>): Record<string, string> {
		return this.signedWith(this.secret, body).headers;
	}

	private event({ ageSeconds }: { ageSeconds?: number }): Uint8Array<ArrayBuffer> {
		return Buffer.from(JSON.stringify(this.fields({ ageSeconds })));
	}

	/** The wire contract of section 8. Without an age there is no `sentAt`. */
	private fields({ ageSeconds }: { ageSeconds?: number }) {
		const sentAt =
			ageSeconds === undefined ? undefined : new Date(Date.now() - ageSeconds * 1000).toISOString();
		const today = new Date().toISOString().slice(0, 10);
		return {
			key: `event:webhook-check-${randomUUID()}`,
			kind: "loan.approved",
			occurredAt: new Date().toISOString(),
			...(sentAt && { sentAt }),
			recipient: { firstName: "Webhook", email: "webhook-check@example.com" },
			tool: { name: "Cordless drill" },
			loan: { startDate: today, endDate: today },
			link: "https://lendloop.example/requests/webhook-check",
		};
	}
}

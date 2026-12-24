import {
	PREVIOUS_SECRET_NAMES,
	REPOSITORY,
	SIGNING_SECRET_NAMES,
} from "../constants.ts";
import { isEntryPoint } from "../entry-point.ts";
import { EnvFile } from "../env-file/index.ts";
import { WEBHOOK_CHECK } from "./constants.ts";
import { EventCases } from "./event-cases.ts";
import type { CaseResult, EventCase, SigningPair } from "./types.ts";

/** Sends good and bad deliveries to the loan-events webhook and compares the answers. */
export class WebhookCheck {
	private readonly url: string;
	private readonly eventCases: EventCases;

	constructor({ url, ...secrets }: { url: string } & SigningPair) {
		this.url = url;
		this.eventCases = new EventCases(secrets);
	}

	async run(): Promise<CaseResult[]> {
		const results: CaseResult[] = [];
		// Built one at a time against the clock, and sent in order.
		for (const eventCase of this.eventCases.make()) results.push(await this.send(eventCase));
		return results;
	}

	private async send({ name, expectedStatus, headers, body }: EventCase): Promise<CaseResult> {
		const expected = this.describe(expectedStatus, "");
		try {
			const response = await fetch(this.url, {
				method: "POST",
				headers,
				body,
				redirect: "manual",
				signal: AbortSignal.timeout(WEBHOOK_CHECK.TIMEOUT_MS),
			});
			const text = await response.text();
			const isPass =
				response.status === expectedStatus &&
				(expectedStatus !== WEBHOOK_CHECK.REFUSED || text === "");
			return { name, expected, received: this.describe(response.status, text), isPass };
		} catch (error) {
			const cause = error instanceof Error ? (error.cause ?? error) : error;
			const reason = (cause as { code?: string }).code ?? (cause as Error).message;
			return { name, expected, received: `no response (${reason})`, isPass: false };
		}
	}

	/** A refusal must also come with an empty body. */
	private describe(status: number, body: string): string {
		if (status !== WEBHOOK_CHECK.REFUSED) return String(status);
		return `${status} ${body === "" ? "empty body" : `with a body of ${body.length} characters`}`;
	}
}

if (isEntryPoint(import.meta.url)) {
	try {
		const envFile = EnvFile.read(REPOSITORY.ENV_FILE);
		const secret = envFile.get(SIGNING_SECRET_NAMES.CONVEX_TO_N8N);
		if (!secret) throw new Error(`Set ${SIGNING_SECRET_NAMES.CONVEX_TO_N8N} in .env first.`);
		const url = process.argv[2] ?? WEBHOOK_CHECK.DEFAULT_URL;
		const previousSecret = envFile.get(PREVIOUS_SECRET_NAMES.CONVEX_TO_N8N);
		const webhookCheck = new WebhookCheck({ url, secret, previousSecret });
		for (const { name, expected, received, isPass } of await webhookCheck.run()) {
			console.log(`${isPass ? "PASS" : "FAIL"}  ${name}: expected ${expected}, received ${received}`);
			if (!isPass) process.exitCode = 1;
		}
	} catch (error) {
		console.error(error instanceof Error ? error.message : error);
		process.exitCode = 1;
	}
}

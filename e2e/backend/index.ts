import type { APIRequestContext, Page } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import { AUTOMATION_ROUTES } from "../../convex/constants";
import { SIGNATURE } from "../../shared/constants";
import { Signer } from "../../shared/signer";
import type { Deployment } from "../deployment";
import { DEPLOYMENT_CLI } from "../deployment/constants";

/** Calls the backend as fast as it can be called, which the screens cannot. */
export class Backend {
	private readonly deployment: Deployment;
	private readonly signer = new Signer();

	constructor(deployment: Deployment) {
		this.deployment = deployment;
	}

	/** A client that acts as whoever is signed in on the page. */
	async clientFor(page: Page) {
		await page.waitForFunction(() => Boolean((window as unknown as { Clerk?: { session?: unknown } }).Clerk?.session));
		const token = await page.evaluate(async () => {
			const { Clerk: clerk } = window as unknown as {
				Clerk: { session: { getToken: (options: { template: string }) => Promise<string | null> } };
			};

			return clerk.session.getToken({ template: "convex" });
		});
		if (!token) throw new Error("That page has no session.");
		const client = new ConvexHttpClient(this.deployment.variable("NEXT_PUBLIC_CONVEX_URL"));
		client.setAuth(token);

		return client;
	}

	/** One signed claim of a notification, as the delivery workflow makes it. */
	async claim(request: APIRequestContext, { key, executionId }: { key: string; executionId: string }) {
		const path = AUTOMATION_ROUTES.CLAIM;
		const body = JSON.stringify({ key, executionId });
		const timestamp = String(Math.floor(Date.now() / SIGNATURE.TIMESTAMP_UNIT_MS));
		const signature = await this.signer.sign({
			message: `${timestamp}.POST.${path}.${body}`,
			secret: this.deployment.variable("N8N_TO_CONVEX_SECRET"),
		});
		const response = await request.post(`${DEPLOYMENT_CLI.SITE_ADDRESS}${path}`, {
			headers: { [SIGNATURE.TIMESTAMP_HEADER]: timestamp, [SIGNATURE.HEADER]: signature },
			data: body,
		});
		const { claimed }: { claimed: boolean } = await response.json();

		return claimed;
	}
}

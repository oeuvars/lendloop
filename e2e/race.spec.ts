import { expect } from "@playwright/test";
import { api } from "../convex/_generated/api";
import { APP_ROUTES } from "../src/lib/routes/constants";
import { Backend } from "./backend";
import { RACE } from "./constants";
import { DEPLOYMENT_CLI } from "./deployment/constants";
import { test } from "./fixtures";

const description = "Lent by the concurrency tests.";

test("two approvals of the same days at once let one through", async ({ people }) => {
	const tool = { name: `Wet saw ${people.suffix}`, description };
	const lender = await people.join("lender");
	const borrower = await people.join("borrower");
	const rival = await people.join("rival");
	await lender.neighbor.list(tool);
	await borrower.neighbor.request(tool.name);
	await rival.neighbor.request(tool.name);
	const client = await new Backend(people.deployment).clientFor(people.page(lender.neighbor));
	const requests = (await client.query(api.loans.incoming, {})).filter((loan) => loan.tool.name === tool.name);
	expect(requests).toHaveLength(2);

	const outcomes = await Promise.allSettled(
		// `skipQueue`, or the client would send the second only after the first was answered.
		requests.map(({ loanId }) => client.mutation(api.loans.approve, { loanId }, { skipQueue: true })),
	);

	expect(outcomes.map(({ status }) => status).sort()).toEqual(["fulfilled", "rejected"]);
	const after = (await client.query(api.loans.incoming, {})).filter((loan) => loan.tool.name === tool.name);
	expect(after.map(({ status }) => status).sort()).toEqual(["approved", "declined"]);
});

test("many claims of one notification at once give it to one of them", async ({ people, request }) => {
	const tool = { name: `Tile cutter ${people.suffix}`, description };
	const lender = await people.join("lender");
	const borrower = await people.join("borrower");
	await lender.neighbor.list(tool);
	const backend = new Backend(people.deployment);
	const page = people.page(borrower.neighbor);

	// n8n must not get there first, so the event is sent nowhere.
	const webhook = { name: "N8N_LOAN_EVENTS_WEBHOOK_URL", value: DEPLOYMENT_CLI.DEAD_WEBHOOK_ADDRESS };
	await people.deployment.withVariable(webhook, async () => {
		await borrower.neighbor.request(tool.name);
		await page.goto(APP_ROUTES.REQUESTS);
		const client = await backend.clientFor(page);
		const [loan] = await client.query(api.loans.mine, {});
		const [{ notificationId }] = loan.activity;

		const claims = await Promise.all(
			Array.from({ length: RACE.CLAIMANTS }, (_, claimant) =>
				backend.claim(request, { key: `event:${notificationId}`, executionId: `race-${claimant}` }),
			),
		);

		expect(claims.filter(Boolean)).toHaveLength(1);
	});
});

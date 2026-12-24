import { randomUUID } from "node:crypto";
import { test } from "@playwright/test";
import { Accounts } from "./accounts";
import { EMAIL_SUBJECT } from "./constants";
import { Mailbox } from "./mailbox";
import { Neighbor } from "./neighbor";

let accounts: Accounts | undefined;

// A hook, because it still runs when the test times out.
test.afterEach(async () => {
	await accounts?.removeAll();
});

test("a tool is listed, requested, approved and returned", async ({ browser, request }) => {
	const suffix = randomUUID().slice(0, 8);
	const tool = { name: `Cordless drill ${suffix}`, description: "Two batteries and a charger." };
	const mailbox = new Mailbox(request);
	const lenderContext = await browser.newContext();
	const borrowerContext = await browser.newContext();
	const lender = new Neighbor(await lenderContext.newPage());
	const borrower = new Neighbor(await borrowerContext.newPage());
	const users = new Accounts({ suffix });
	accounts = users;

	const { lenderAddress, borrowerAddress } = await test.step("two people sign in", async () => {
		const lenderAddress = await users.make("lender");
		const borrowerAddress = await users.make("borrower");
		await lender.signIn(lenderAddress);
		await borrower.signIn(borrowerAddress);

		return { lenderAddress, borrowerAddress };
	});

	await test.step("the lender lists a tool", async () => {
		await lender.list(tool);
	});

	await test.step("the borrower requests it and the lender is emailed", async () => {
		await borrower.request(tool.name);
		await mailbox.expectOne({ recipient: lenderAddress, subject: EMAIL_SUBJECT.REQUESTED(tool.name) });
	});

	await test.step("the borrower cannot see the lender's address before approval", async () => {
		await borrower.openRequest(tool.name);
		await borrower.expectNotToSee(lenderAddress);
	});

	await test.step("the lender approves", async () => {
		await lender.approve(tool.name);
	});

	await test.step("the borrower is emailed and sees the lender's address", async () => {
		await mailbox.expectOne({ recipient: borrowerAddress, subject: EMAIL_SUBJECT.APPROVED(tool.name) });
		await borrower.expectToSee(lenderAddress);
	});

	await test.step("the lender marks it returned and the borrower is emailed", async () => {
		await lender.markReturned(tool.name);
		await mailbox.expectOne({ recipient: borrowerAddress, subject: EMAIL_SUBJECT.RETURNED(tool.name) });
	});

	await test.step("no email arrived twice", async () => {
		await mailbox.expectNoDuplicates();
	});

	await lenderContext.close();
	await borrowerContext.close();
});

import { expect, test as base } from "@playwright/test";
import { EMAIL_SUBJECT } from "./constants";
import { test } from "./fixtures";

test("a tool is listed, requested, approved and returned", async ({ people, mailbox }) => {
	const tool = { name: `Cordless drill ${people.suffix}`, description: "Two batteries and a charger." };

	const { lender, borrower } = await base.step("two people sign in", async () => ({
		lender: await people.join("lender"),
		borrower: await people.join("borrower"),
	}));
	// The borrower in a second browser, which has no session until a link asks for one.
	const borrowerElsewhere = await people.visitor();
	const requestEmail = { recipient: lender.emailAddress, subject: EMAIL_SUBJECT.REQUESTED(tool.name) };
	const approvalEmail = { recipient: borrower.emailAddress, subject: EMAIL_SUBJECT.APPROVED(tool.name) };

	await base.step("the lender lists a tool", async () => {
		await lender.neighbor.list(tool);
	});

	await base.step("the borrower requests it and the lender is emailed", async () => {
		await borrower.neighbor.request(tool.name);
		await mailbox.expectOne(requestEmail);
	});

	await base.step("the borrower cannot see the lender's address before approval", async () => {
		await borrower.neighbor.openRequest(tool.name);
		await borrower.neighbor.expectNotToSee(lender.emailAddress);
	});

	await base.step("the lender approves", async () => {
		await lender.neighbor.approve(tool.name);
	});

	await base.step("the borrower is emailed and sees the lender's address", async () => {
		await mailbox.expectOne(approvalEmail);
		await borrower.neighbor.expectToSee(lender.emailAddress);
	});

	await base.step("the lender marks it returned on Home and the borrower is emailed", async () => {
		await lender.neighbor.markReturned();
		await mailbox.expectOne({ recipient: borrower.emailAddress, subject: EMAIL_SUBJECT.RETURNED(tool.name) });
	});

	await base.step("the links still open the loan once it is over", async () => {
		await lender.neighbor.follow(await mailbox.linkIn(requestEmail), { toolName: tool.name });
		await borrower.neighbor.follow(await mailbox.linkIn(approvalEmail), { toolName: tool.name });
		await borrower.neighbor.expectNotToSee(lender.emailAddress);
	});

	await base.step("a signed-out reader signs in from the link and ends on the loan", async () => {
		await borrowerElsewhere.signInFrom(await mailbox.linkIn(approvalEmail), {
			emailAddress: borrower.emailAddress,
			toolName: tool.name,
		});
	});

	await base.step("no email arrived twice", async () => {
		await mailbox.expectNoDuplicates();
	});

	await expect(people.page(borrowerElsewhere)).toHaveURL(/\/requests\//);
});

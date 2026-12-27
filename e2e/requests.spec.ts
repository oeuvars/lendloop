import { EMAIL_SUBJECT, TEST_PEOPLE } from "./constants";
import { test } from "./fixtures";

const description = "Lent by the request tests.";

test("a lender declines a request and the borrower is told", async ({ people, mailbox }) => {
	const tool = { name: `Jigsaw ${people.suffix}`, description };
	const lender = await people.join("lender");
	const borrower = await people.join("borrower");
	await lender.neighbor.list(tool);
	await borrower.neighbor.request(tool.name);

	await lender.neighbor.decline(tool.name);

	await mailbox.expectOne({ recipient: borrower.emailAddress, subject: EMAIL_SUBJECT.DECLINED(tool.name) });
	await borrower.neighbor.openRequest(tool.name);
	await borrower.neighbor.expectNotToSee(lender.emailAddress);
});

test("a borrower cancels a request and the lender is told", async ({ people, mailbox }) => {
	const tool = { name: `Sander ${people.suffix}`, description };
	const lender = await people.join("lender");
	const borrower = await people.join("borrower");
	await lender.neighbor.list(tool);
	await borrower.neighbor.request(tool.name);

	await borrower.neighbor.cancelRequest(tool.name);

	await mailbox.expectOne({ recipient: lender.emailAddress, subject: EMAIL_SUBJECT.CANCELLED(tool.name) });
});

test("approving one of two requests for the same day declines the other", async ({ people, mailbox }) => {
	const tool = { name: `Ladder ${people.suffix}`, description };
	const lender = await people.join("lender");
	const borrower = await people.join("borrower");
	const rival = await people.join("rival");
	await lender.neighbor.list(tool);
	await borrower.neighbor.request(tool.name);
	await rival.neighbor.request(tool.name);

	await lender.neighbor.approveFrom(tool.name, { borrower: TEST_PEOPLE.FIRST_NAME.borrower });

	await mailbox.expectOne({ recipient: borrower.emailAddress, subject: EMAIL_SUBJECT.APPROVED(tool.name) });
	await mailbox.expectOne({ recipient: rival.emailAddress, subject: EMAIL_SUBJECT.DECLINED(tool.name) });
});

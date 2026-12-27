import { EMAIL_SUBJECT } from "./constants";
import { test } from "./fixtures";

test("a lender renames a listing and then removes it", async ({ people, mailbox }) => {
	const tool = { name: `Hedge trimmer ${people.suffix}`, description: "Lent by the listing tests." };
	const renamed = `${tool.name} long reach`;
	const lender = await people.join("lender");
	const borrower = await people.join("borrower");
	await lender.neighbor.list(tool);

	await lender.neighbor.rename({ from: tool.name, to: renamed });
	await borrower.neighbor.expectListed(renamed, { isListed: true });
	await borrower.neighbor.request(renamed);
	await lender.neighbor.removeListing(renamed);

	// Removing a listing declines what waits on it.
	await mailbox.expectOne({ recipient: borrower.emailAddress, subject: EMAIL_SUBJECT.DECLINED(renamed) });
	await borrower.neighbor.expectListed(renamed, { isListed: false });
});

import { expect } from "@playwright/test";
import { APP_ROUTES } from "../src/lib/routes/constants";
import { AUTOMATION } from "./automation/constants";
import { DEMO_BOARD, EMAIL_SUBJECT, OPERATIONS_ADDRESS } from "./constants";
import { test } from "./fixtures";

const workflow = "overdue-reminders";

test("an overdue loan is reminded once, however often the workflow runs", async ({ mailbox }) => {
	const { BORROWER_ADDRESS: borrower, SUBJECT_PATTERN: subject } = DEMO_BOARD.OVERDUE;
	const reminders = async () =>
		(await mailbox.subjectsFor(borrower)).filter((found) => subject.test(found)).length;

	await expect.poll(reminders, { timeout: AUTOMATION.FAILURE_TIMEOUT_MS }).toBe(1);
	// Waiting is the point: the workflow has to run again and send nothing.
	await new Promise((resolve) => setTimeout(resolve, AUTOMATION.TWO_RUNS_MS));
	expect(await reminders()).toBe(1);
});

test("a failed run reaches the error handler, which tells the app and operations", async ({ people, mailbox }) => {
	const email = { recipient: OPERATIONS_ADDRESS, subject: EMAIL_SUBJECT.WORKFLOW_FAILED(workflow) };
	const reported = async () =>
		(await mailbox.textsOf(email)).filter(
			(text) => text.includes("Node: Fetch overdue loans") && text.includes("Convex received the report: yes"),
		).length;
	const before = await reported();

	// Without it the app cannot build links, and answers the reminder run with 500.
	await people.deployment.withVariable({ name: "APP_BASE_URL", value: null }, async () => {
		await expect.poll(reported, { timeout: AUTOMATION.FAILURE_TIMEOUT_MS }).toBeGreaterThan(before);
	});

	const admin = await people.joinAsAdmin();
	const page = people.page(admin.neighbor);
	await page.goto(APP_ROUTES.ADMIN_AUTOMATION);
	await expect(page.getByText(`${workflow}, node Fetch overdue loans`).first()).toBeVisible();
});

import { expect } from "@playwright/test";
import { APP_ROUTES } from "../src/lib/routes/constants";
import { DEMO_BOARD } from "./constants";
import { test } from "./fixtures";
import { APP_NAMES } from "./neighbor/constants";

test("an admin sees every loan and removes a listing", async ({ people }) => {
	const tool = { name: `Pressure washer ${people.suffix}`, description: "Lent by the admin tests." };
	const lender = await people.join("lender");
	await lender.neighbor.list(tool);
	const admin = await people.joinAsAdmin();
	const page = people.page(admin.neighbor);

	await page.goto(APP_ROUTES.ADMIN_LOANS);
	await expect(page.getByRole("main").getByText("Roof ladder").first()).toBeVisible();

	await page.goto(APP_ROUTES.ADMIN_LISTINGS);
	await admin.neighbor.openRow(tool.name);
	await admin.neighbor.hold(page.getByRole("button", { name: APP_NAMES.REMOVE_BUTTON }), {
		until: page.getByText(`${tool.name} removed.`),
	});

	await lender.neighbor.expectListed(tool.name, { isListed: false });
});

test("an admin marks a lender as trusted", async ({ people }) => {
	const admin = await people.joinAsAdmin();
	const page = people.page(admin.neighbor);
	await page.goto(APP_ROUTES.ADMIN_LENDERS);
	await page.getByRole("main").getByRole("listitem").getByRole("link", { name: DEMO_BOARD.BUSY_LENDER }).click();
	const trusted = page.getByRole("switch", { name: new RegExp(DEMO_BOARD.BUSY_LENDER) });
	const wasTrusted = await trusted.isChecked();

	await trusted.click();

	await expect(trusted).toBeChecked({ checked: !wasTrusted });
	await page.reload();
	await expect(trusted).toBeChecked({ checked: !wasTrusted });
	await trusted.click();
	await expect(trusted).toBeChecked({ checked: wasTrusted });
});

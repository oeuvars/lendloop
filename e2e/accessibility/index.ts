import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { ACCESSIBILITY } from "../constants";

/** Scans a page against WCAG, once it has its content, in each color scheme. */
export class AccessibilityScan {
	private readonly page: Page;

	constructor(page: Page) {
		this.page = page;
	}

	/** Fails softly, so one run reports every page that breaks a rule. */
	async expectNoViolations(label: string) {
		for (const colorScheme of ACCESSIBILITY.SCHEMES) {
			// Reduced motion, so that nothing is scanned halfway through a fade.
			await this.page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
			await this.settle();
			const { violations } = await new AxeBuilder({ page: this.page })
				.withTags([...ACCESSIBILITY.TAGS])
				.exclude(ACCESSIBILITY.EXCLUDED)
				.analyze();
			const found = violations.flatMap(({ id, help, nodes }) =>
				nodes.map((node) => `${id}: ${help} at ${node.target.join(" ")}\n${node.failureSummary}`),
			);
			expect.soft(found, `${label} (${colorScheme})`).toEqual([]);
		}
	}

	private async settle() {
		await expect(this.page.getByRole("heading").first()).toBeVisible();
		await this.page.waitForLoadState("networkidle");
	}
}

import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { ACCESSIBILITY } from "../constants";
import { expectContent } from "../readiness";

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
			await expectContent(this.page);
			const { violations } = await new AxeBuilder({ page: this.page })
				.withTags([...ACCESSIBILITY.TAGS])
				.exclude(ACCESSIBILITY.EXCLUDED)
				.disableRules([...ACCESSIBILITY.DISABLED_RULES])
				.analyze();
			const found = violations.flatMap(({ id, help, nodes }) =>
				nodes
					.filter((node) => !this.isAccepted(id, node))
					.map((node) => `${id}: ${help} at ${node.target.join(" ")}\n${node.failureSummary}`),
			);
			expect.soft(found, `${label} (${colorScheme})`).toEqual([]);
		}
	}

	private isAccepted(rule: string, { any }: { any: { data: unknown }[] }) {
		const { rule: acceptedRule, foreground, background } = ACCESSIBILITY.ACCEPTED_CONTRAST;
		if (rule !== acceptedRule) return false;

		return any.some(({ data }) => {
			const { fgColor, bgColor } = data as { fgColor?: string; bgColor?: string };

			return fgColor === foreground && bgColor === background;
		});
	}
}

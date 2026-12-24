import { TOOL } from "../../../shared/constants";
import type { PublicTool } from "../../../shared/types";
import { CATEGORY_DISPLAY } from "../../lib/catalog/constants";
import { HOME_LINKS, TOOL_LIST } from "./constants";
import type { CategoryGroup } from "./types";

/** How many of the tools nobody has today. */
export function countFree(tools: PublicTool[]) {
	return tools.filter((tool) => !tool.isOnLoan).length;
}

/** The tools under their categories, in the design's order. Empty categories are left out. */
export function groupByCategory(tools: PublicTool[]): CategoryGroup[] {
	return TOOL.CATEGORIES.flatMap((category) => {
		const members = tools.filter((tool) => tool.category === category);
		if (members.length === 0) return [];

		return {
			category,
			name: CATEGORY_DISPLAY.NAMES[category],
			anchorId: `${HOME_LINKS.CATEGORY_ANCHOR_PREFIX}${category}`,
			tools: members,
			freeCount: countFree(members),
		};
	});
}

/** The groups as two columns of near equal height, keeping their order. */
export function splitIntoColumns(groups: CategoryGroup[]) {
	const heights = groups.map((group) => group.tools.length + TOOL_LIST.HEADING_ROWS);
	const half = heights.reduce((total, height) => total + height, 0) / 2;
	let filled = 0;
	let split = 0;

	while (split < groups.length && Math.abs(filled + heights[split] - half) <= Math.abs(filled - half)) {
		filled += heights[split++];
	}

	return [groups.slice(0, split), groups.slice(split)];
}

import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import type { ToolSummary } from "../../../shared/types";
import { CONDITION_DISPLAY } from "./constants";

/** Writes the two facts about a tool itself, its category and its condition. */
export class ToolFacts {
	/** One by one, as they stand under the name of a tool: "Garden", "Condition fair". */
	of({ category, condition }: Pick<ToolSummary, "category" | "condition">) {
		const conditionName = CONDITION_DISPLAY.NAMES[condition].toLowerCase();

		return [CATEGORY_DISPLAY.NAMES[category], `${CONDITION_DISPLAY.LABEL} ${conditionName}`];
	}

	/** In one line, as the row of a tool gives them: "Garden, fair". */
	summaryOf({ category, condition }: Pick<ToolSummary, "category" | "condition">) {
		return `${CATEGORY_DISPLAY.NAMES[category]}, ${CONDITION_DISPLAY.NAMES[condition].toLowerCase()}`;
	}
}

export const toolFacts = new ToolFacts();

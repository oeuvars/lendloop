import { toolPictures } from "@/lib/tool-pictures";
import type { ToolSummary } from "../../../shared/types";
import { FREE_TOOL_HASH } from "./constants";

/** The tools a person can borrow on a day, those that are not out and not their own. */
export class FreeTools {
	/**
	 * In an order that another date changes and that holds all of one day. Each tool has its place from
	 * the date and its id alone, so one that goes out or arrives does not reorder the others. The first
	 * of them that has a picture leads.
	 */
	on(date: string, { tools }: { tools: ToolSummary[] }): ToolSummary[] {
		const ordered = tools
			.filter((tool) => !tool.isOnLoan && !tool.isOwn)
			.map((tool) => ({ tool, place: this.hash(`${date}/${tool.toolId}`) }))
			.sort(
				(first, second) =>
					first.place - second.place || first.tool.toolId.localeCompare(second.tool.toolId),
			)
			.map(({ tool }) => tool);
		const lead = ordered.find((tool) => toolPictures.of(tool) !== null);

		return lead ? [lead, ...ordered.filter((tool) => tool !== lead)] : ordered;
	}

	private hash(text: string) {
		let hash: number = FREE_TOOL_HASH.OFFSET;
		for (let index = 0; index < text.length; index += 1) {
			hash = Math.imul(hash ^ text.charCodeAt(index), FREE_TOOL_HASH.PRIME) >>> 0;
		}

		return hash;
	}
}

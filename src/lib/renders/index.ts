import type { ToolCategory } from "../../../shared/types";
import { TOOL_RENDERS } from "./constants";
import type { ToolRender } from "./types";

/** Finds the studio picture of a tool by the name it was listed under. */
export class ToolRenders {
	private readonly renders = new Map<string, ToolRender>(
		TOOL_RENDERS.TOOLS.map(({ name, id, middleWidth, width, height }): [string, ToolRender] => {
			const file = (size: number) =>
				`${TOOL_RENDERS.PATH}/${id}/${TOOL_RENDERS.FILE_NAME.replace("{width}", String(size))}`;
			const widths = [...TOOL_RENDERS.THUMBNAIL_WIDTHS, middleWidth, width];
			const srcSet = widths.map((size) => `${file(size)} ${size}w`).join(", ");

			const clear = TOOL_RENDERS.CLEAR_SPACE[id];

			return [this.keyOf(name), { id, src: file(middleWidth), srcSet, width, height, clear }];
		}),
	);

	/** Ignores case and the space around the name. Null for a tool nobody has photographed. */
	find(name: string) {
		return this.renders.get(this.keyOf(name)) ?? null;
	}

	/** The picture that stands for a category. */
	ofCategory(category: ToolCategory) {
		// Every category names a tool that has a picture, which a test holds to.
		return this.find(TOOL_RENDERS.CATEGORY_STAND_INS[category]) as ToolRender;
	}

	private keyOf(name: string) {
		return name.trim().toLowerCase();
	}
}

export const toolRenders = new ToolRenders();

import { toolRenders } from "@/lib/renders";
import type { ChosenPicture, PicturedTool } from "./types";

/** Which picture stands for a tool. It is decided here and nowhere else. */
export class ToolPictures {
	/**
	 * The lender's photo, then the render of that name, then null, which callers draw as a tool without
	 * a picture. A photo with `failedAddress`, one that did not load, counts as none. A new address is
	 * another photo and is tried again.
	 */
	of({ name, photo }: PicturedTool, { failedAddress }: { failedAddress?: string | null } = {}): ChosenPicture | null {
		if (photo && photo.large !== failedAddress && photo.small !== failedAddress) {
			return { kind: "photo", photo };
		}
		const render = toolRenders.find(name);

		return render ? { kind: "render", render } : null;
	}
}

export const toolPictures = new ToolPictures();

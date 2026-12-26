import type { ToolPhoto } from "../../../../shared/types";
import { PHOTO_PLACES } from "./constants";
import type { PictureVariables } from "./types";

/**
 * Turns the size of a photo into the CSS variables that say how wide it is drawn in each place, and how high
 * that makes the header of a roomy pane. It is never wider than its file, and never so wide that it gets
 * higher than its place allows. `100cqi` in a value is the width of the pane, and `100%` that of the header.
 */
export class PhotoPlacement {
	private readonly width: number;
	private readonly height: number;

	constructor({ width, height }: Pick<ToolPhoto, "width" | "height">) {
		this.width = width;
		this.height = height;
	}

	/** Behind the header of a wide pane, and under the text of a narrow one. */
	inHeader(): PictureVariables {
		const { TOP, RIGHT, WIDEST, TALLEST, LEAST_LEFT } = PHOTO_PLACES.HEADER;
		const hanging = this.widthWithin({ widest: WIDEST, tallest: TALLEST });
		const inFlow = this.widthWithin({ widest: this.width, tallest: PHOTO_PLACES.NARROW_HEADER.TALLEST });
		const { ROOMY_HEADER } = PHOTO_PLACES;
		const roomy = this.widthWithin({ widest: ROOMY_HEADER.WIDEST, tallest: ROOMY_HEADER.TALLEST });
		const underRoomy = Math.ceil((roomy * this.height) / this.width) + ROOMY_HEADER.SPACE_UNDER;

		return {
			"--picture-top": `${TOP}px`,
			"--picture-right": `${RIGHT}px`,
			"--picture-width": `min(${hanging}px, 100cqi - ${LEAST_LEFT + RIGHT}px)`,
			"--picture-narrow-width": `min(${inFlow}px, 100%)`,
			"--picture-roomy-width": `${roomy}px`,
			"--picture-roomy-header-height": `${Math.max(ROOMY_HEADER.LEAST_HEIGHT, underRoomy)}px`,
		};
	}

	/** Beside a form. It stands in the middle of the room that the form leaves, and shrinks with the pane. */
	besideForm(): PictureVariables {
		const { LEAST_LEFT, WIDEST, TALLEST } = PHOTO_PLACES.BESIDE_FORM;
		const width = this.widthWithin({ widest: WIDEST, tallest: TALLEST });

		return {
			"--picture-right": `calc((100% - ${LEAST_LEFT}px - var(--picture-width)) / 2)`,
			"--picture-width": `min(${width}px, 100% - ${LEAST_LEFT}px)`,
		};
	}

	private widthWithin({ widest, tallest }: { widest: number; tallest: number }) {
		return Math.min(this.width, widest, Math.floor((tallest * this.width) / this.height));
	}
}

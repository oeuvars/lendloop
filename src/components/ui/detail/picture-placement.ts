import { PICTURE } from "./constants";
import type { HeaderSpot, PicturePlaces, PictureSpot, PictureVariables } from "./types";

/**
 * Turns the shape of a picture and the place it is meant for into the CSS variables that put it there.
 * A picture too tall for its place is drawn narrower, so that it never reaches below the limit.
 * `100cqi` in a value is the width of the pane.
 */
export class PicturePlacement {
	private readonly heightPerWidth: number;

	/** Takes the size of the largest file, or anything else that has the picture's shape. */
	constructor({ width, height }: { width: number; height: number }) {
		this.heightPerWidth = height / width;
	}

	/**
	 * Behind a header. `isInFlow` says that a narrow pane sets the picture under the text, so it gets no
	 * variables there.
	 */
	inHeader({ header, narrowHeader }: PicturePlaces) {
		const style: PictureVariables = {
			"--picture-right": `${header.right}px`,
			"--picture-top": `${header.top}px`,
			"--picture-width": this.hangingWidth(header, PICTURE.LOWEST.HEADER),
			"--picture-cut": this.cutOf(header),
			...(narrowHeader && this.inNarrowHeader(narrowHeader)),
		};

		return { style, isInFlow: narrowHeader === null };
	}

	/**
	 * Beside a form, where it shrinks with the room the form leaves. Its left edge is the one of the picture
	 * at full width, so what runs past the pane shrinks with it.
	 */
	besideForm(spot: PictureSpot): PictureVariables {
		const room = PICTURE.FULL_SIZE_PANE - spot.least;
		const right = room - spot.width;
		const factor = Number((spot.width / room).toFixed(3));
		const width = this.widthIn(spot, PICTURE.LOWEST.BESIDE_FORM);

		return {
			"--picture-left": `max(${spot.least}px, 100cqi - ${width + right}px)`,
			"--picture-top": `${spot.top}px`,
			"--picture-width": `min(${width}px, (100cqi - ${spot.least}px) * ${factor})`,
		};
	}

	/**
	 * The foot of the picture stays where it is at full width, so a picture that shrinks moves away from the
	 * title and leaves no empty strip under it. `--picture-narrow-room` is how far down the header it reaches.
	 */
	private inNarrowHeader(spot: HeaderSpot): PictureVariables {
		const width = this.hangingWidth(spot, PICTURE.LOWEST.NARROW_HEADER);
		const fullHeight = this.widthIn(spot, PICTURE.LOWEST.NARROW_HEADER) * this.heightPerWidth;
		const foot = Math.round(spot.top + fullHeight);

		return {
			"--picture-narrow-right": `${spot.right}px`,
			"--picture-narrow-top": `calc(${foot}px - ${width} * ${this.heightPerWidth})`,
			"--picture-narrow-width": width,
			"--picture-narrow-cut": "max(0px, -1 * var(--picture-narrow-top))",
			"--picture-narrow-room": `${foot - PICTURE.NARROW_PANE_TOP}px`,
		};
	}

	/** Shrinks with the pane, so that the left edge never comes closer than `least`. */
	private hangingWidth(spot: HeaderSpot, lowest: number) {
		return `min(${this.widthIn(spot, lowest)}px, 100cqi - ${spot.least + spot.right}px)`;
	}

	private widthIn({ width, top }: PictureSpot, lowest: number) {
		return Math.min(width, Math.floor((lowest - top) / this.heightPerWidth));
	}

	/**
	 * How much of the picture stands above the pane. A pane that scrolls hides that part by itself, and
	 * one that does not would let it cover the bar above.
	 */
	private cutOf({ top }: PictureSpot) {
		return `${Math.max(-top, 0)}px`;
	}
}

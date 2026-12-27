import type { ClearSpace } from "@/lib/renders/types";
import { PICTURE } from "./constants";
import type { NarrowHeaderSpot, PicturePlaces, PictureSpot, PictureVariables } from "./types";

/**
 * Turns the shape of a picture and the place it is meant for into the CSS variables that put it there.
 * A picture too tall for its place is drawn narrower, so that it never reaches below the limit.
 * `100cqi` in a value is the width of the pane.
 */
export class PicturePlacement {
	private readonly heightPerWidth: number;
	private readonly toolHeightPerWidth: number;
	private readonly fileWidth: number;
	private readonly clear: ClearSpace;

	/**
	 * Takes the size of the largest file and how far its tool stands from the edges, which a shape without
	 * clear space leaves out. Beside a form, a wide pane grows a picture to half that width at most.
	 */
	constructor({
		width,
		height,
		clear = { top: 0, right: 0, bottom: 0 },
	}: {
		width: number;
		height: number;
		clear?: ClearSpace;
	}) {
		this.heightPerWidth = height / width;
		// The pixels are subtracted before the division, so that a whole width does not fall just under itself.
		this.toolHeightPerWidth = (height - clear.top - clear.bottom) / width;
		this.fileWidth = width;
		this.clear = clear;
	}

	/**
	 * Behind a header. `isInFlow` says that a narrow pane sets the picture under the text, so it gets no
	 * variables there.
	 */
	inHeader({ header, narrowHeader }: PicturePlaces) {
		const style: PictureVariables = {
			...this.inWideHeader(header),
			...(narrowHeader && this.inNarrowHeader(narrowHeader)),
		};

		return { style, isInFlow: narrowHeader === null };
	}

	/**
	 * Beside a form. A pane wider than `FULL_SIZE_PANE` draws it larger and puts it in the middle between the
	 * form and the right edge of the pane. A narrower pane draws it smaller by the room the form leaves. Its
	 * left edge never comes nearer to the form than `least`. `inset` is how far the corner that `spot` is
	 * measured from lies inside the pane.
	 */
	besideForm(spot: PictureSpot, { inset = PICTURE.WIDE_PANE_PADDING }: { inset?: number } = {}): PictureVariables {
		const { FULL_SIZE_PANE, FORM_END, LOWEST, WIDE_PANE } = PICTURE;
		const factor = Number((spot.width / (FULL_SIZE_PANE - spot.least)).toFixed(3));
		const width = this.widthIn(spot, LOWEST.BESIDE_FORM);
		const grownSpot = { ...spot, width: Math.min(this.fileWidth / 2, WIDE_PANE.WIDEST) };
		const widest = Math.max(width, this.widthIn(grownSpot, LOWEST.BESIDE_FORM));
		const grown = `${width}px + max(0px, 100cqi - ${FULL_SIZE_PANE}px) * ${WIDE_PANE.GROWTH}`;

		return {
			"--picture-left": `max(${spot.least}px, 50cqi + ${FORM_END / 2 - inset}px - var(--picture-width) / 2)`,
			"--picture-top": `${spot.top}px`,
			"--picture-width": `min(${widest}px, ${grown}, (100cqi - ${spot.least}px) * ${factor})`,
		};
	}

	/**
	 * At every width of a wide pane the tool ends at the right edge of the content and its top stands at
	 * `top`. A narrower pane draws it smaller, so that the left edge of the file never comes closer than
	 * `least`. The width that the variables hold is the file's, so the clear space counts as a share of it.
	 */
	private inWideHeader(spot: PictureSpot): PictureVariables {
		const { LOWEST, WIDE_PANE_PADDING } = PICTURE;
		const widest = this.widthIn(spot, LOWEST.HEADER, this.toolHeightPerWidth);
		// The room from `least` to the right edge of the content holds the file up to the tool's right edge.
		const roomShare = this.shareOfWidth(this.fileWidth - this.clear.right);
		const rightShare = this.shareOfWidth(this.clear.right);

		return {
			"--picture-right": `calc(${WIDE_PANE_PADDING}px - var(--picture-width) * ${rightShare})`,
			"--picture-top": `calc(${spot.top}px - var(--picture-width) * ${this.shareOfWidth(this.clear.top)})`,
			"--picture-width": `min(${widest}px, (100cqi - ${spot.least + WIDE_PANE_PADDING}px) / ${roomShare})`,
		};
	}

	/**
	 * The foot of the picture stays where it is at full width, so a picture that shrinks moves away from the
	 * title and leaves no empty strip under it. `--picture-narrow-room` is how far down the header it reaches.
	 */
	private inNarrowHeader(spot: NarrowHeaderSpot): PictureVariables {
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
	private hangingWidth(spot: NarrowHeaderSpot, lowest: number) {
		return `min(${this.widthIn(spot, lowest)}px, 100cqi - ${spot.least + spot.right}px)`;
	}

	/** The width of a spot, or less where what has `heightPerWidth` would reach below `lowest`. */
	private widthIn({ width, top }: PictureSpot, lowest: number, heightPerWidth = this.heightPerWidth) {
		return Math.min(width, Math.floor((lowest - top) / heightPerWidth));
	}

	private shareOfWidth(pixels: number) {
		return Number((pixels / this.fileWidth).toFixed(4));
	}
}

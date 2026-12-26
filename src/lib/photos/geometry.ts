import { PHOTO } from "../../../shared/constants";
import type { PixelArea, PixelSize } from "./types";

/** The sizes and the crop of the two files of a picture. */
export class PhotoGeometry {
	/** The whole picture with its longest edge within the bound, and never larger than the original. */
	largeSizeOf({ width, height }: PixelSize): PixelSize {
		const scale = Math.min(1, PHOTO.LARGE_MAX_EDGE / Math.max(width, height));

		return { width: this.scaled(width, scale), height: this.scaled(height, scale) };
	}

	/** The square in the middle of the picture, as high or as wide as its shorter edge. */
	middleSquareOf({ width, height }: PixelSize): PixelArea {
		const edge = Math.min(width, height);

		return {
			left: Math.floor((width - edge) / 2),
			top: Math.floor((height - edge) / 2),
			width: edge,
			height: edge,
		};
	}

	/** The small file: that square within the bound, and never larger than the original. */
	smallSizeOf({ width, height }: PixelSize): PixelSize {
		const edge = Math.min(PHOTO.SMALL_MAX_EDGE, width, height);

		return { width: edge, height: edge };
	}

	/** A very long and thin picture keeps one pixel of its short edge. */
	private scaled(edge: number, scale: number) {
		return Math.max(1, Math.round(edge * scale));
	}
}

import { PHOTO_PREPARING } from "./constants";
import { PhotoFailure } from "./failure";
import { PhotoGeometry } from "./geometry";
import type { OpenedImage, PixelArea, PixelSize, PreparedPicture } from "./types";

/**
 * Turns a chosen file into the two files that are sent: upright, small, and without the camera's data,
 * which a canvas does not carry over. It needs a browser (`createImageBitmap`, a canvas, `FileReader` and
 * `Image`), which the `edge-runtime` of the tests lacks, so it has no test.
 */
export class PhotoPreparer {
	private readonly geometry = new PhotoGeometry();

	async prepare(file: File): Promise<PreparedPicture> {
		const image = await this.open(file);
		try {
			const size = this.geometry.largeSizeOf(image);
			const whole = { left: 0, top: 0, width: image.width, height: image.height };
			const large = await this.draw(image, { area: whole, size });
			const small = await this.draw(image, {
				area: this.geometry.middleSquareOf(image),
				size: this.geometry.smallSizeOf(image),
			});

			return {
				large: await this.addressOf(large),
				small: await this.addressOf(small),
				...size,
				files: { large, small },
				fileName: file.name,
			};
		} finally {
			image.release();
		}
	}

	/** An `<img>` may still open what `createImageBitmap` refuses. It turns a photograph upright by itself. */
	private async open(file: File): Promise<OpenedImage> {
		try {
			const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

			return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
		} catch {
			// The content policy has no `blob:`, so the address holds the bytes.
			const image = new Image();
			image.src = await this.addressOf(file);
			await image.decode();
			if (!image.naturalWidth || !image.naturalHeight) throw new PhotoFailure("unreadable");

			return {
				source: image,
				width: image.naturalWidth,
				height: image.naturalHeight,
				release: () => image.removeAttribute("src"),
			};
		}
	}

	/** Draws an area of the image at a size, and writes it as a file. */
	private async draw(image: OpenedImage, { area, size }: { area: PixelArea; size: PixelSize }) {
		const canvas = document.createElement("canvas");
		canvas.width = size.width;
		canvas.height = size.height;
		try {
			const context = canvas.getContext("2d");
			if (!context) throw new PhotoFailure("unreadable");

			context.fillStyle = PHOTO_PREPARING.GROUND;
			context.fillRect(0, 0, size.width, size.height);
			context.imageSmoothingQuality = "high";
			context.drawImage(
				image.source,
				area.left,
				area.top,
				area.width,
				area.height,
				0,
				0,
				size.width,
				size.height,
			);

			return await this.encode(canvas);
		} finally {
			// A browser on a phone holds the pixels of a canvas until its size is gone.
			canvas.width = 0;
			canvas.height = 0;
		}
	}

	/** A browser that cannot write a type answers with a PNG, which is never sent. */
	private async encode(canvas: HTMLCanvasElement) {
		for (const { type, quality } of [PHOTO_PREPARING.FIRST_FORMAT, PHOTO_PREPARING.FALLBACK_FORMAT]) {
			const file = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
			if (file?.type === type) return file;
		}
		throw new PhotoFailure("unreadable");
	}

	private addressOf(file: Blob) {
		return new Promise<string>((resolve, reject) => {
			const reader = new FileReader();
			reader.addEventListener("load", () => resolve(String(reader.result)));
			reader.addEventListener("error", () => reject(new PhotoFailure("unreadable")));
			reader.readAsDataURL(file);
		});
	}
}

import type { PhotoTicket, ToolPhoto } from "../../../shared/types";

/** The two files of one picture. */
export interface PhotoFiles {
	large: Blob;
	small: Blob;
}

/**
 * A picture made ready in the browser and not yet sent. Its addresses are `data:` addresses of its two
 * files, so whatever draws a saved photo draws it too.
 */
export interface PreparedPicture extends ToolPhoto {
	files: PhotoFiles;
	/** Name of the file the person chose. */
	fileName: string;
}

/** A width and a height, in pixels. */
export interface PixelSize {
	width: number;
	height: number;
}

/** A rectangle of a picture, in pixels from its left and top edges. */
export interface PixelArea extends PixelSize {
	left: number;
	top: number;
}

/** A file the browser has opened as a picture, upright. */
export interface OpenedImage extends PixelSize {
	source: CanvasImageSource;
	/** Frees what the browser holds for it. */
	release: () => void;
}

/** What can go wrong with a picture, each with a sentence in `PHOTO_PROBLEMS`. */
export type PhotoProblem = "too-large" | "unreadable" | "offline" | "upload-failed" | "too-many";

/** One upload: leave to store, and what to store. */
export interface PhotoUpload {
	ticket: PhotoTicket;
	files: PhotoFiles;
}

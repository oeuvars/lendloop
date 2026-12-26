import { PHOTO } from "../../../shared/constants";
import type { StoredPhoto } from "../../../shared/types";
import { PHOTO_SENDING } from "./constants";
import { PhotoFailure } from "./failure";
import type { PhotoUpload } from "./types";

/**
 * Sends the two files of one picture, once. It uses `XMLHttpRequest`, which reports how far an upload is
 * where `fetch` does not. It needs a browser, so it has no test.
 */
export class PhotoUploader {
	/** `onProgress` gets the share of the upload that has left, from 0 to 1. */
	send(
		{ ticket, files }: PhotoUpload,
		{ onProgress }: { onProgress?: (share: number) => void },
	): Promise<StoredPhoto> {
		return new Promise((resolve, reject) => {
			const request = new XMLHttpRequest();
			const body = new FormData();
			body.append(PHOTO.PARTS.LARGE, files.large, PHOTO.PARTS.LARGE);
			body.append(PHOTO.PARTS.SMALL, files.small, PHOTO.PARTS.SMALL);

			const fail = () => reject(new PhotoFailure(navigator.onLine ? "upload-failed" : "offline"));

			request.open("PUT", ticket.address);
			for (const [name, value] of Object.entries(ticket.headers)) request.setRequestHeader(name, value);
			request.responseType = "json";
			request.timeout = PHOTO_SENDING.TIME_LIMIT_MS;
			request.upload.addEventListener("progress", ({ lengthComputable, loaded, total }) => {
				if (lengthComputable) onProgress?.(loaded / total);
			});
			request.addEventListener("load", () => {
				if (request.status === PHOTO_SENDING.STORED_STATUS && request.response) {
					resolve(request.response as StoredPhoto);
				} else fail();
			});
			request.addEventListener("error", fail);
			request.addEventListener("abort", fail);
			request.addEventListener("timeout", fail);
			request.send(body);
		});
	}
}

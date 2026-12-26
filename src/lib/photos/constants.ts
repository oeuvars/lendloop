import type { PhotoProblem } from "./types";

/**
 * How a chosen file is made ready.
 */
export const PHOTO_PREPARING = {
	/** A larger file is refused before it is read (in bytes). */
	FILE_MAX_BYTES: 40 * 1024 * 1024,

	/** What shows through a picture with transparency, because a JPEG has none. */
	GROUND: "#ffffff",

	/** Asked of the browser first. */
	FIRST_FORMAT: { type: "image/webp", quality: 0.82 },

	/** Asked for where the browser answers the first with another type, as Safari does. */
	FALLBACK_FORMAT: { type: "image/jpeg", quality: 0.85 },
} as const;

/**
 * How a picture is sent.
 */
export const PHOTO_SENDING = {
	/**
	 * How long one upload may take (in milliseconds). The ticket lives five minutes, and the service
	 * checks it again after the last byte has arrived.
	 */
	TIME_LIMIT_MS: 4 * 60 * 1000,

	/** The status the service answers once both files are stored. */
	STORED_STATUS: 201,
} as const;

/**
 * What a person is told at the field when a picture fails. The field puts "Error:" in front.
 */
export const PHOTO_PROBLEMS = {
	/** The chosen file is over the limit, and was not read. */
	"too-large": `That file is over ${PHOTO_PREPARING.FILE_MAX_BYTES / (1024 * 1024)} MB. Choose a smaller one.`,

	/** The browser could not open the file as a picture. */
	unreadable: "That file could not be opened as a picture. Choose a JPEG or PNG.",

	/** There is no connection, so nothing was sent. */
	offline: "You are offline, so the picture was not sent. Connect and try again.",

	/** The service did not take the picture, or did not answer in time. */
	"upload-failed": "The picture was not sent. Check your connection and try again.",

	/** The hourly limit on uploads is reached. */
	"too-many": "You have sent too many pictures in the last hour. Wait and try again.",
} as const satisfies Record<PhotoProblem, string>;

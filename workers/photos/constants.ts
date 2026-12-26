import { PHOTO, SIGNATURE } from "../../shared/constants";

/**
 * The paths the Worker answers on.
 */
export const ROUTES = {
	/**
	 * A picture, `/photos/<uuid>`, or one of its two files below it. The first group is the
	 * key, the second the file.
	 */
	PICTURE: new RegExp(
		`^/photos/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:/(${PHOTO.PARTS.LARGE}|${PHOTO.PARTS.SMALL}))?$`,
	),
} as const;

/**
 * Bounds on one upload.
 */
export const UPLOAD = {
	/** Largest body taken (in bytes): both files and the multipart framing around them. */
	MAX_BODY_BYTES: PHOTO.LARGE_MAX_BYTES + PHOTO.SMALL_MAX_BYTES + 16 * 1024,
} as const;

/**
 * Every request the Worker turns down: the word its log line carries and the status it answers.
 */
export const REFUSALS = {
	/** No signature of Convex for this method and path, or one that is too old. */
	TICKET: { code: "ticket-refused", status: 401 },

	/** An upload that does not say how long it is. */
	LENGTH_MISSING: { code: "length-missing", status: 411 },

	/** An upload longer than two files can be. */
	BODY_TOO_LARGE: { code: "body-too-large", status: 413 },

	/** A body that is no multipart form. */
	BODY_UNREADABLE: { code: "body-unreadable", status: 400 },

	/** A form without both files. */
	PART_MISSING: { code: "part-missing", status: 400 },

	/** A file over its own byte limit. */
	PART_TOO_LARGE: { code: "part-too-large", status: 413 },

	/** Bytes that are no JPEG or WebP a browser draws. */
	IMAGE_UNSUPPORTED: { code: "image-unsupported", status: 415 },

	/** A picture that moves. */
	IMAGE_ANIMATED: { code: "image-animated", status: 415 },

	/** A JPEG or WebP that is cut short or whose parts do not add up. */
	IMAGE_DAMAGED: { code: "image-damaged", status: 400 },

	/** A picture with more pixels on an edge than its file may have. */
	EDGE_TOO_LONG: { code: "edge-too-long", status: 413 },

	/** A second upload under the same key. */
	ALREADY_STORED: { code: "already-stored", status: 409 },

	/** A path that names nothing, or a picture that is not there. */
	NOT_FOUND: { code: "not-found", status: 404 },

	/** A method the path does not take. */
	METHOD_NOT_ALLOWED: { code: "method-not-allowed", status: 405 },
} as const;

/**
 * Headers of an answer that carries a picture, or says the browser's copy still holds.
 */
export const PICTURE_HEADERS = {
	/** A browser may keep its own copy for a day. No shared cache may keep one. */
	"Cache-Control": "private, max-age=86400",

	/** The stated type is the one to draw with. */
	"X-Content-Type-Options": "nosniff",

	/** Opened by itself, the file can load and run nothing. */
	"Content-Security-Policy": "default-src 'none'; sandbox",

	/** Search engines leave it out. */
	"X-Robots-Tag": "noindex",
} as const;

/**
 * Headers that let a page of any origin upload and read the answer. There are no cookies here,
 * and the ticket is the only authority.
 */
export const UPLOAD_CORS_HEADERS = {
	/** Any origin may ask. */
	"Access-Control-Allow-Origin": "*",
} as const;

/**
 * What a preflight for an upload is told.
 */
export const PREFLIGHT_HEADERS = {
	...UPLOAD_CORS_HEADERS,

	/** The one method a page sends from another origin. */
	"Access-Control-Allow-Methods": "PUT",

	/** The two headers of a ticket. */
	"Access-Control-Allow-Headers": `${SIGNATURE.TIMESTAMP_HEADER}, ${SIGNATURE.HEADER}`,
} as const;

/**
 * How the JPEG format marks its parts. Every marker follows a `0xFF` byte.
 */
export const JPEG = {
	/** Opens every marker. */
	PREFIX: 0xff,

	/** After the prefix inside a scan: the prefix was data. */
	STUFFED: 0x00,

	/** A marker with no length, used by arithmetic coding. */
	TEMPORARY: 0x01,

	/** First of the eight restart markers, which stand inside a scan. */
	FIRST_RESTART: 0xd0,

	/** Last of the restart markers. */
	LAST_RESTART: 0xd7,

	/** Start of the image. */
	START: 0xd8,

	/** End of the image. */
	END: 0xd9,

	/** Start of a scan, with its coded data behind it. */
	SCAN: 0xda,

	/** The frames a browser draws: baseline, extended and progressive. */
	FRAMES: [0xc0, 0xc1, 0xc2] as readonly number[],

	/** Lossless, hierarchical and arithmetic frames, which browsers do not draw. */
	UNDRAWABLE_FRAMES: [
		0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
	] as readonly number[],

	/** Huffman tables, quantization tables and the restart interval. */
	TABLES: [0xc4, 0xdb, 0xdd] as readonly number[],

	/** Application segment of the JFIF header. */
	APP0: 0xe0,

	/** Application segment an ICC profile is split over. */
	APP2: 0xe2,

	/** Name that opens a JFIF header, the closing zero included. */
	JFIF_NAME: "JFIF\0",

	/** Bytes of a JFIF header before the size of its thumbnail. */
	JFIF_FIELDS_LENGTH: 12,

	/** Name that opens a piece of an ICC profile, the closing zero included. */
	ICC_NAME: "ICC_PROFILE\0",

	/** Bytes of a piece before the profile's own: the name, its number and the count. */
	ICC_HEADER_LENGTH: 14,
} as const;

/**
 * How the WebP format marks its parts.
 */
export const WEBP = {
	/** Flag in `VP8X` for an ICC profile. */
	PROFILE_FLAG: 0x20,

	/** Flag in `VP8X` for transparency. */
	ALPHA_FLAG: 0x10,

	/** Flag in `VP8X` for animation. */
	ANIMATION_FLAG: 0x02,

	/** Bytes of the `VP8X` chunk. */
	HEADER_LENGTH: 10,

	/** First byte of lossless data. */
	LOSSLESS_SIGNATURE: 0x2f,

	/** Bytes that follow the frame tag of a lossy key frame. */
	LOSSY_START_CODE: [0x9d, 0x01, 0x2a],

	/** Chunks that make a picture move. */
	ANIMATION_CHUNKS: ["ANIM", "ANMF"] as readonly string[],
} as const;

/**
 * Bounds on what a stored picture may carry besides its pixels.
 */
export const COLOR_PROFILE = {
	/** Largest ICC profile kept (in bytes). A larger one is dropped. */
	MAX_BYTES: 16 * 1024,
} as const;

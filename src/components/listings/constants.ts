import type { PictureActivity } from "./types";

/**
 * The section that shows the person's own listings.
 */
export const LISTING_SECTION = {
	/** Heads the list, and names it in the back link of a phone. */
	title: "My listings",
	/** Said while the list loads. */
	loadingLabel: "Loading your listings",
	/** Said by the opened pane while the listing is on its way. */
	openedLoadingLabel: "Loading the listing",
} as const;

/**
 * What the opened pane says when the address names none of the person's listings.
 */
export const LISTING_NOT_FOUND = {
	/** Follows a title that says the listing was not found. */
	REASON: "It may belong to someone else, or the link may be wrong.",
} as const;

/**
 * What is typed into listings and not yet saved.
 */
export const LISTING_DRAFTS = {
	/**
	 * Names the draft of a listing that does not exist yet. It is also the segment of the address of its
	 * form, so it is the opened id there.
	 */
	NEW_KEY: "new",
} as const;

/**
 * The offer to remove a listing.
 */
export const LISTING_REMOVAL = {
	/** What removing does to neighbors, in the offer and in its confirmation. */
	CONSEQUENCE: "Neighbors will no longer see it, and open requests for it will be declined.",
} as const;

/**
 * The field of a listing's picture: what it takes and what it says.
 */
export const PICTURE_FIELD = {
	/** Names the field. */
	LABEL: "Picture",

	/** The files the picker offers, which on a phone includes the camera. */
	ACCEPT: "image/*",

	/** On the button while there is no picture. It also names the file input then. */
	CHOOSE: "Choose a picture",

	/** On the button that picks another picture. */
	REPLACE: "Replace",

	/** On the button that takes the picture away. */
	REMOVE: "Remove",

	/** Names the file input once there is a picture, so that saying "Replace" finds it. */
	REPLACE_NAME: "Replace the picture",

	/** Names the button that takes the picture away. */
	REMOVE_NAME: "Remove the picture",

	/** Stands where a file's name would, for a picture that is saved already. */
	SAVED: "Shown to neighbors now",

	/** Said while a chosen file is opened and made small. */
	READING: "Reading the picture",

	/** Followed by how much has been sent, in percent. */
	SENDING: "Sending",

	/** Said once to a screen reader when sending starts. It also names the progress bar. */
	SENDING_ANNOUNCEMENT: "Sending the picture",

	/** Said to a screen reader after a choice, where `{name}` stands for the file's name. */
	CHOSEN: "Picture chosen: {name}",

	/** Said to a screen reader after the picture was taken away. */
	REMOVED: "Picture removed",
} as const;

/**
 * The picture of a draft while nothing happens to it.
 */
export const PICTURE_AT_REST = {
	/** No file is being opened. */
	isReading: false,

	/** Nothing is being sent. */
	percentSent: null,

	/** Nothing has gone wrong. */
	problem: null,
} as const satisfies PictureActivity;

/**
 * What stands for the name of a tool that has none typed yet.
 */
export const UNNAMED_TOOL = {
	/** Completes the text of its picture. */
	IN_A_SENTENCE: "the new tool",
} as const;

/**
 * The categories as a way into the form for a new listing.
 */
export const CATEGORY_TILES = {
	/** How wide the picture of a compact tile is drawn, roughly, which picks the file to load. */
	PICTURE_SIZES: "10rem",

	/** How wide the picture of a large tile is drawn, roughly, which picks the file to load. */
	LARGE_PICTURE_SIZES: "(min-width: 64rem) 18rem, 45vw",

	/** Short examples under each category name on the large cards. */
	EXAMPLES: {
		"power-tools": "Drill, sander, jigsaw",
		"hand-tools": "Hammer, plane, sockets",
		garden: "Barrow, trimmer, can",
		kitchen: "Mixer, pan, pasta machine",
		camping: "Tent, stove, cool box",
		cleaning: "Washer, carpet cleaner",
		automotive: "Jack, ramps",
		other: "Ladders and the rest",
	},
} as const;

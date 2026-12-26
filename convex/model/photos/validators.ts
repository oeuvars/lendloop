import { v } from "convex/values";

/** What the browser passes on from the photos service, untouched. */
export const storedPhoto = v.object({
	key: v.string(),
	width: v.number(),
	height: v.number(),
	receipt: v.string(),
});

import { describe, expect, it } from "vitest";
import type { PreparedPicture } from "@/lib/photos/types";
import { LISTING_LIMITS } from "../../../shared/constants";
import type { Listing, ToolPhoto } from "../../../shared/types";
import { LISTING_PROBLEMS } from "./constants";
import { ListingDrafts } from "./listing-drafts";
import type { ListingDraft } from "./types";

const drafts = new ListingDrafts();

const photo: ToolPhoto = { large: "https://photos.test/a", small: "https://photos.test/s", width: 4, height: 3 };

const chosen: PreparedPicture = {
	large: "data:image/webp;base64,AA==",
	small: "data:image/webp;base64,AQ==",
	width: 4,
	height: 3,
	files: { large: new Blob(), small: new Blob() },
	fileName: "trimmer.jpg",
};

const draft: ListingDraft = {
	name: "Hedge trimmer",
	category: "garden",
	condition: "fair",
	description: "Cuts to 50 cm.",
	photo: null,
};

const pictured: ListingDraft = { ...draft, photo };

describe("ListingDrafts.of", () => {
	it("takes the fields of the form and nothing else", () => {
		const listing = { ...pictured, isListed: true, canRemove: false } as Listing;

		expect(drafts.of(listing)).toEqual(pictured);
	});
});

describe("ListingDrafts.check", () => {
	it("trims the text it sends", () => {
		const check = drafts.check({ ...draft, name: "  Saw  ", description: "  Sharp.  " });

		expect(check.problems).toEqual({});
		expect(check.listing).toEqual({
			name: "Saw",
			category: draft.category,
			condition: draft.condition,
			description: "Sharp.",
		});
	});

	it("accepts an empty description", () => {
		expect(drafts.check({ ...draft, description: "" }).listing).not.toBeNull();
	});

	it("measures the trimmed name against both limits", () => {
		const shortest = "a".repeat(LISTING_LIMITS.NAME_MIN_LENGTH);
		const longest = "a".repeat(LISTING_LIMITS.NAME_MAX_LENGTH);

		expect(drafts.check({ ...draft, name: shortest }).listing).not.toBeNull();
		expect(drafts.check({ ...draft, name: ` ${longest} ` }).listing).not.toBeNull();
		expect(drafts.check({ ...draft, name: ` ${shortest.slice(1)}   ` }).problems).toEqual({
			name: LISTING_PROBLEMS.NAME_TOO_SHORT,
		});
		expect(drafts.check({ ...draft, name: `${longest}a` }).problems).toEqual({
			name: LISTING_PROBLEMS.NAME_TOO_LONG,
		});
	});

	it("takes a description at the limit and refuses one over it", () => {
		const longest = "a".repeat(LISTING_LIMITS.DESCRIPTION_MAX_LENGTH);
		const over = drafts.check({ ...draft, description: `${longest}a` });

		expect(drafts.check({ ...draft, description: longest }).listing).not.toBeNull();
		expect(over.listing).toBeNull();
		expect(over.problems).toEqual({ description: LISTING_PROBLEMS.DESCRIPTION_TOO_LONG });
	});

	it("asks for both choices", () => {
		const check = drafts.check({ ...draft, category: "", condition: "" });

		expect(check.listing).toBeNull();
		expect(check.problems).toEqual({
			category: LISTING_PROBLEMS.CATEGORY_MISSING,
			condition: LISTING_PROBLEMS.CONDITION_MISSING,
		});
	});

	it("does not check the picture and does not put it among the fields", () => {
		const check = drafts.check({ ...draft, photo: chosen });

		expect(check.problems).toEqual({});
		expect(check.listing).not.toHaveProperty("photo");
	});
});

describe("ListingDrafts.changed", () => {
	const change = (kept: Parameters<ListingDrafts["changed"]>[0], changes: object, saved = pictured) =>
		drafts.changed(kept, { changes, saved, isSending: false });

	it("keeps typed text without the picture, which stays the listing's", () => {
		const kept = change(undefined, { name: "Saw" });

		expect(kept).not.toHaveProperty("photo");
		expect(drafts.shown(kept, pictured)).toEqual({ ...pictured, name: "Saw" });
		const replaced = { ...photo, large: "https://photos.test/b" };
		expect(drafts.shown(kept, { ...pictured, photo: replaced }).photo).toBe(replaced);
	});

	it("keeps a chosen picture, and its removal", () => {
		const kept = change(undefined, { photo: chosen });

		expect(drafts.shown(kept, pictured).photo).toBe(chosen);
		expect(drafts.shown(change(kept, { photo: null }), pictured).photo).toBeNull();
		expect(change(kept, { name: "Saw" })?.photo).toBe(chosen);
	});

	it("drops the draft once it holds what is saved", () => {
		expect(change(change(undefined, { name: "Saw" }), { name: draft.name })).toBeUndefined();
		expect(change(change(undefined, { photo: chosen }, draft), { photo: null }, draft)).toBeUndefined();
	});

	it("keeps it while a save is on its way", () => {
		expect(drafts.changed(undefined, { changes: {}, saved: draft, isSending: true })).toBeDefined();
	});
});

describe("ListingDrafts.afterSending", () => {
	const kept = { name: "Saw", category: "garden", condition: "fair", description: "", photo: chosen } as const;

	it("drops a draft that was sent as it is", () => {
		expect(drafts.afterSending(kept, kept)).toBeUndefined();
	});

	it("keeps text typed since, and lets go of the picture that was saved", () => {
		const after = drafts.afterSending({ ...kept, name: "Hand saw" }, kept);

		expect(after).toMatchObject({ name: "Hand saw" });
		expect(after).not.toHaveProperty("photo");
	});

	it("keeps a picture chosen since", () => {
		const later = { ...kept, photo: { ...chosen, large: "data:image/webp;base64,Ag==" } };

		expect(drafts.afterSending(later, kept)).toBe(later);
	});
});

describe("ListingDrafts.pictureChange", () => {
	it("sends a chosen picture", () => {
		expect(drafts.pictureChange({ ...draft, photo: chosen }, draft)).toBe(chosen);
		expect(drafts.pictureChange({ ...draft, photo: chosen }, pictured)).toBe(chosen);
	});

	it("takes a saved picture away", () => {
		expect(drafts.pictureChange(draft, pictured)).toBeNull();
	});

	it("leaves the picture alone otherwise", () => {
		expect(drafts.pictureChange(pictured, pictured)).toBeUndefined();
		expect(drafts.pictureChange(draft, draft)).toBeUndefined();
	});
});

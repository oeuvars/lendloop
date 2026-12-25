import { describe, expect, it } from "vitest";
import { LISTING_LIMITS } from "../../../shared/constants";
import type { Listing } from "../../../shared/types";
import { LISTING_PROBLEMS } from "./constants";
import { ListingDrafts } from "./listing-drafts";
import type { ListingDraft } from "./types";

const drafts = new ListingDrafts();

const draft: ListingDraft = {
	name: "Hedge trimmer",
	category: "garden",
	condition: "fair",
	description: "Cuts to 50 cm.",
};

describe("ListingDrafts.of", () => {
	it("takes the four fields of a listing and nothing else", () => {
		const listing = { ...draft, isListed: true, canRemove: false } as Listing;

		expect(drafts.of(listing)).toEqual(draft);
	});
});

describe("ListingDrafts.isSame", () => {
	it("holds for equal text and choices", () => {
		expect(drafts.isSame(draft, { ...draft })).toBe(true);
	});

	it.each<Partial<ListingDraft>>([
		{ name: "Hedge trimmer " },
		{ category: "other" },
		{ condition: "" },
		{ description: "" },
	])("fails after %o", (change) => {
		expect(drafts.isSame(draft, { ...draft, ...change })).toBe(false);
	});
});

describe("ListingDrafts.check", () => {
	it("trims the text it sends", () => {
		const check = drafts.check({ ...draft, name: "  Saw  ", description: "  Sharp.  " });

		expect(check.problems).toEqual({});
		expect(check.listing).toEqual({ ...draft, name: "Saw", description: "Sharp." });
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
});

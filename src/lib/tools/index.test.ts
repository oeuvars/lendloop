import { describe, expect, it } from "vitest";
import { LISTING_LIMITS, TOOL } from "../../../shared/constants";
import type { Listing } from "../../../shared/types";
import { LISTING_PROBLEMS } from "./constants";
import { tools } from "./index";
import type { ListingDraft } from "./types";

const draft: ListingDraft = {
	name: "Cordless drill",
	category: "power-tools",
	condition: "good",
	description: "Two batteries.",
};

describe("tools.categoryFrom", () => {
	it("reads every category", () => {
		for (const category of TOOL.CATEGORIES) expect(tools.categoryFrom(category)).toBe(category);
	});

	it("reads anything else as no category", () => {
		for (const value of [null, "", "Garden", "garden ", "boats"]) {
			expect(tools.categoryFrom(value)).toBeUndefined();
		}
	});
});

describe("tools.browsePath", () => {
	it("holds the category in the query", () => {
		expect(tools.browsePath()).toBe("/tools");
		expect(tools.browsePath("hand-tools")).toBe("/tools?category=hand-tools");
	});
});

describe("tools.listedFirst", () => {
	const listing = (name: string, isListed: boolean) => ({ name, isListed }) as Listing;

	it("moves removed listings to the end and keeps each group in order", () => {
		const listings = [listing("a", false), listing("b", true), listing("c", false), listing("d", true)];

		expect(tools.listedFirst(listings).map(({ name }) => name)).toEqual(["b", "d", "a", "c"]);
		expect(listings.map(({ name }) => name)).toEqual(["a", "b", "c", "d"]);
	});
});

describe("tools.checkDraft", () => {
	it("trims the text it sends", () => {
		const check = tools.checkDraft({ ...draft, name: "  Saw  ", description: "  Sharp.  " });

		expect(check.problems).toEqual({});
		expect(check.listing).toEqual({ ...draft, name: "Saw", description: "Sharp." });
	});

	it("accepts an empty description", () => {
		expect(tools.checkDraft({ ...draft, description: "" }).listing).not.toBeNull();
	});

	it("measures the trimmed name against both limits", () => {
		const shortest = "a".repeat(LISTING_LIMITS.NAME_MIN_LENGTH);
		const longest = "a".repeat(LISTING_LIMITS.NAME_MAX_LENGTH);

		expect(tools.checkDraft({ ...draft, name: shortest }).listing).not.toBeNull();
		expect(tools.checkDraft({ ...draft, name: ` ${longest} ` }).listing).not.toBeNull();
		expect(tools.checkDraft({ ...draft, name: ` ${shortest.slice(1)}   ` }).problems).toEqual({
			name: LISTING_PROBLEMS.NAME_TOO_SHORT,
		});
		expect(tools.checkDraft({ ...draft, name: `${longest}a` }).problems).toEqual({
			name: LISTING_PROBLEMS.NAME_TOO_LONG,
		});
	});

	it("refuses a description over the limit", () => {
		const description = "a".repeat(LISTING_LIMITS.DESCRIPTION_MAX_LENGTH + 1);
		const check = tools.checkDraft({ ...draft, description });

		expect(check.listing).toBeNull();
		expect(check.problems).toEqual({ description: LISTING_PROBLEMS.DESCRIPTION_TOO_LONG });
	});

	it("asks for both choices", () => {
		const check = tools.checkDraft({ ...draft, category: "", condition: "" });

		expect(check.listing).toBeNull();
		expect(check.problems).toEqual({
			category: LISTING_PROBLEMS.CATEGORY_MISSING,
			condition: LISTING_PROBLEMS.CONDITION_MISSING,
		});
	});
});

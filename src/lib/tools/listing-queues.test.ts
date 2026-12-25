import { describe, expect, it } from "vitest";
import type { Id } from "../../../convex/_generated/dataModel";
import type { Listing } from "../../../shared/types";
import { LISTING_GROUPS } from "./constants";
import { ListingQueues } from "./listing-queues";

const queues = new ListingQueues();

const listing = (id: string, { isListed }: { isListed: boolean }) =>
	({ toolId: id as Id<"tools">, isListed }) as Listing;

describe("ListingQueues.of", () => {
	const mixed = [
		listing("a", { isListed: false }),
		listing("b", { isListed: true }),
		listing("c", { isListed: false }),
		listing("d", { isListed: true }),
	];

	it("puts listed before removed and keeps each group as it arrived", () => {
		const { groups } = queues.of(mixed);

		expect(groups.map((group) => [group.title, group.listings.map(({ toolId }) => toolId)])).toEqual([
			[LISTING_GROUPS.LISTED, ["b", "d"]],
			[LISTING_GROUPS.REMOVED, ["a", "c"]],
		]);
	});

	it("gives the ids in the order of the rows", () => {
		expect(queues.of(mixed).ids).toEqual(["b", "d", "a", "c"]);
		expect(mixed.map(({ toolId }) => toolId)).toEqual(["a", "b", "c", "d"]);
	});

	it("leaves out a group without rows", () => {
		const titles = (listings: Listing[]) => queues.of(listings).groups.map((group) => group.title);

		expect(titles([listing("a", { isListed: true })])).toEqual([LISTING_GROUPS.LISTED]);
		expect(titles([listing("a", { isListed: false })])).toEqual([LISTING_GROUPS.REMOVED]);
		expect(queues.of([])).toEqual({ groups: [], ids: [] });
	});
});

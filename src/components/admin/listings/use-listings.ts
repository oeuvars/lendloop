"use client";

import { usePaginatedQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { ADMIN_PAGE_SIZES } from "../constants";

/** The listed tools, newest first, as far as they have been loaded. Each side of the pane reads its own. */
export function useListings() {
	const { results, status, loadMore } = usePaginatedQuery(
		api.tools.list,
		{},
		{ initialNumItems: ADMIN_PAGE_SIZES.LISTINGS },
	);

	return {
		tools: results,
		status,
		/** In the order of the rows, undefined while the first page loads. */
		ids: status === "LoadingFirstPage" ? undefined : results.map((tool) => tool.toolId),
		isNothingListed: results.length === 0 && status === "Exhausted",
		loadMore: () => loadMore(ADMIN_PAGE_SIZES.LISTINGS),
	};
}

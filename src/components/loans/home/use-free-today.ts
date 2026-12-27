"use client";

import { usePaginatedQuery } from "convex/react";
import { useEffect, useState } from "react";
import { useDates } from "@/components/shell/use-dates";
import { tools } from "@/lib/tools";
import { FREE_TOOL_READ } from "@/lib/tools/constants";
import { api } from "../../../../convex/_generated/api";
import { HOME_COUNTS } from "./constants";
import type { FreeToday } from "./types";

/**
 * The tools the person can borrow today. It reads on while there is more and too few are free to fill the
 * side. It is undefined until there are enough or all were read, so that the first rows do not change
 * places, and from then on it follows the list.
 */
export function useFreeToday(): FreeToday | undefined {
	const { results, status, loadMore } = usePaginatedQuery(
		api.tools.list,
		{},
		{ initialNumItems: FREE_TOOL_READ.PAGE_SIZE },
	);
	const dates = useDates();
	const [hasShown, setHasShown] = useState(false);
	const free = tools.freeOn(dates.today, { tools: results });
	const isComplete = status === "Exhausted";
	const isShort = free.length < HOME_COUNTS.FREE_ROWS;
	const isReady = status !== "LoadingFirstPage" && (isComplete || !isShort);
	if (isReady && !hasShown) setHasShown(true);

	useEffect(() => {
		if (status === "CanLoadMore" && isShort) loadMore(FREE_TOOL_READ.PAGE_SIZE);
	}, [status, isShort, loadMore]);

	if (!isReady && !hasShown) return undefined;

	return { tools: free, isComplete, hasNeighborTools: results.some((tool) => !tool.isOwn) };
}

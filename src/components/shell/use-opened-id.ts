"use client";

import { createContext, useContext, useLayoutEffect, useState } from "react";
import { useIsWide } from "./use-is-wide";

/** What a `SplitPane` tells each of its two sides about what is open. */
export const OpenedContext = createContext<{
	/** The id in the URL. */
	openedId: string | null;
	pane: "list" | "opened";
	/** The id that showed last while the URL named none. Both sides share it, so they agree. */
	lastShownId: string | null;
	keepShown: (id: string) => void;
} | null>(null);

/**
 * The id of what shows as opened, for what a `SplitPane` renders. `ids` are those of the list in the
 * order it shows them, undefined while they load.
 *
 * The id in the URL wins. While the URL names none, it is the one that showed last if `ids` still holds
 * it, and otherwise the first, so a wide window shows something without a redirect. Null when there is
 * nothing to show, and in the list of a phone with nothing opened, where no row is marked.
 */
export function useOpenedId(ids?: readonly string[]) {
	const opened = useContext(OpenedContext);
	if (!opened) throw new Error("useOpenedId needs a SplitPane above it.");
	const { openedId, pane, lastShownId, keepShown } = opened;
	const isWide = useIsWide();
	// A page the person left stays in the document, hidden, while the URL moves on. The opened side holds
	// its own copy of the id, so such a page does not turn into the one that replaced it.
	const [seenId, setSeenId] = useState(openedId);
	const addressedId = pane === "opened" ? seenId : openedId;
	// A list moves its rows while a person works, and what they are reading has to stay.
	const isStillListed = lastShownId !== null && ids?.includes(lastShownId);
	const standingId = isStillListed ? lastShownId : (ids?.[0] ?? null);
	const isNothingShown = pane === "list" && !isWide;
	const shownId = addressedId ?? (isNothingShown ? null : standingId);

	useLayoutEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- Layout effects do not run while a route is hidden, so a hidden page keeps its id, and a shown one corrects itself before it paints.
		setSeenId(openedId);
	}, [openedId]);

	useLayoutEffect(() => {
		if (addressedId === null && shownId !== null) keepShown(shownId);
	}, [addressedId, shownId, keepShown]);

	return shownId;
}

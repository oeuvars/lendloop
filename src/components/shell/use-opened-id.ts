"use client";

import { useRouter } from "next/navigation";
import { createContext, startTransition, useContext, useLayoutEffect, useState } from "react";
import { useIsWide } from "./use-is-wide";

/** What a `SplitPane` gives each of its two sides: what is open, and the moves of the focus between them. */
export const OpenedContext = createContext<{
	/** The id in the URL, or the one the URL is about to name. */
	openedId: string | null;
	/** Sets `openedId` ahead of the URL, until the transition it is called in has finished. */
	showAhead: (id: string) => void;
	pane: "list" | "opened";
	/** The id that showed last while the URL named none. Both sides share it, so they agree. */
	lastShownId: string | null;
	keepShown: (id: string) => void;
	/** The two functions of `usePaneFocus`. */
	focusOpenedPane: () => void;
	focusListLink: (link: { to: string }) => void;
} | null>(null);

/** The context of the `SplitPane` above. It throws where there is none. */
export function useOpened() {
	const opened = useContext(OpenedContext);
	if (!opened) {
		throw new Error("useOpenedId, useShowInstead, usePaneFocus and OpenedTitle need a SplitPane above them.");
	}

	return opened;
}

/**
 * The id of what shows as opened, for what a `SplitPane` renders. `ids` are those of the list in the
 * order it shows them, undefined while they load. A row that stands for several things gives all their
 * ids, first the one it opens.
 *
 * The id in the URL wins. While the URL names none, it is the one that showed last if `ids` still holds
 * it, and otherwise the first, so a wide window shows something without a redirect. Null when there is
 * nothing to show, and in the list of a phone with nothing opened, where no row is marked.
 */
export function useOpenedId(ids?: readonly string[]) {
	const { openedId, pane, lastShownId, keepShown } = useOpened();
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

/**
 * Shows another thing in place of the opened one, after an action that hands over to it, such as the
 * approval of a request beside the opened one. `path` is the address of that thing.
 *
 * When the URL names something, `path` takes its place in the history, and both sides show the other
 * thing before its page has loaded. When it names nothing, the pane changes in place, and the `ids`
 * given to `useOpenedId` have to hold the id. The pane starts at its top in both cases. Nothing happens
 * when the thing is already the opened one, so an action need not ask.
 *
 * Call it in the handler of the action, before any `await`, or the opened thing first shows what became
 * of it. On a phone the opened pane takes the focus. In a wide window the caller moves it with
 * `usePaneFocus`, because the button that was pressed is gone.
 */
export function useShowInstead() {
	const { openedId, showAhead, lastShownId, keepShown } = useOpened();
	const router = useRouter();

	return (id: string, { path }: { path: string }) => {
		// The address that names nothing hands over too when it showed the same thing, so that a person who
		// goes back to it does not find the one that was replaced.
		if (openedId === null || openedId === lastShownId) keepShown(id);
		if (openedId === null || openedId === id) return;

		startTransition(() => {
			showAhead(id);
			router.replace(path, { scroll: false });
		});
	};
}

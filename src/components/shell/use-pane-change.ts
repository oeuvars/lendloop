"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { useIsWide } from "./use-is-wide";

/** Focuses the first link `within` the list that is `matching`, and the list itself when none is. */
function focusLink({
	within: list,
	matching,
	preventScroll,
}: {
	within: HTMLElement | null;
	matching: (link: HTMLAnchorElement) => boolean;
	preventScroll?: boolean;
}) {
	const link = Array.from(list?.querySelectorAll("a") ?? []).find(matching);
	(link ?? list)?.focus({ preventScroll });
}

/** Whether an element on the screen has the focus. One that was just hidden keeps it until the next frame. */
function isFocusHeld() {
	const holder = document.activeElement;

	return holder !== document.body && Boolean(holder?.getClientRects().length);
}

/**
 * Moves between the list and the opened thing. When another thing shows, the opened pane starts at its
 * top. A phone shows one of the two, so there the page also starts at its top with the focus on the
 * opened pane, and going back returns the list to where it was, with the focus on the row that was
 * opened. A wide window shows both, and there the opened pane takes the focus only when the address names
 * something else and nothing on the screen holds it. Put the refs on the two panes. `focusOpenedPane` and
 * `focusListLink` are the functions of `usePaneFocus`.
 */
export function usePaneChange({
	openedId,
	lastShownId,
}: {
	/** The id in the URL, or the one the URL is about to name. */
	openedId: string | null;
	/** What the opened pane shows while the URL names nothing. */
	lastShownId: string | null;
}) {
	const listRef = useRef<HTMLElement>(null);
	const openedRef = useRef<HTMLDivElement>(null);
	const leftRef = useRef({ openedId, lastShownId });
	const listOffsetRef = useRef(0);
	const isWide = useIsWide();
	const isListAlone = openedId === null && !isWide;

	const focusOpenedPane = useCallback(() => {
		const pane = openedRef.current;
		// The pane is off the screen in a section the person left, and behind the list of a phone. The window
		// shows something else then, and stays where it is.
		if (!pane?.getClientRects().length) return;

		pane.focus({ preventScroll: true });
		pane.scrollTop = 0;
		// A phone scrolls the window, not the pane.
		window.scrollTo(0, 0);
	}, []);

	const focusListLink = useCallback(({ to }: { to: string }) => {
		focusLink({ within: listRef.current, matching: (link) => link.getAttribute("href") === to });
	}, []);

	// Layout effects, so that the page has moved before it paints.
	useLayoutEffect(() => {
		const left = leftRef.current;
		const isSameAddress = left.openedId === openedId;
		if (isSameAddress && left.lastShownId === lastShownId) return;
		leftRef.current = { openedId, lastShownId };

		if (openedRef.current) openedRef.current.scrollTop = 0;
		if (isSameAddress) return;

		if (isWide) {
			// What had the focus can leave with its page, such as the link of a page that found nothing.
			if (!isFocusHeld()) focusOpenedPane();
			return;
		}

		if (openedId !== null) {
			focusOpenedPane();
			return;
		}

		window.scrollTo(0, listOffsetRef.current);
		focusLink({
			within: listRef.current,
			matching: (link) => link.pathname.endsWith(`/${left.openedId}`),
			preventScroll: true,
		});
	}, [openedId, lastShownId, isWide, focusOpenedPane]);

	// A hidden list cannot say how far it was scrolled, so the offset is recorded while the list shows.
	// The listener leaves in the same commit that hides the list, before the shorter page can scroll.
	useLayoutEffect(() => {
		if (!isListAlone) return;

		const record = () => {
			listOffsetRef.current = window.scrollY;
		};
		record();
		window.addEventListener("scroll", record, { passive: true });

		return () => window.removeEventListener("scroll", record);
	}, [isListAlone]);

	return { listRef, openedRef, focusOpenedPane, focusListLink };
}

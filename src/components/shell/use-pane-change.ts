"use client";

import { useLayoutEffect, useRef } from "react";
import { useIsWide } from "./use-is-wide";

/**
 * Moves between the list and the opened thing. When another thing shows, the opened pane starts at its
 * top. A phone shows one of the two, so there the page also starts at its top with the focus on the
 * opened pane, and going back returns the list to where it was, with the focus on the row that was
 * opened. Put the refs on the two panes.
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

	// Layout effects, so that the page has moved before it paints.
	useLayoutEffect(() => {
		const left = leftRef.current;
		const isSameAddress = left.openedId === openedId;
		if (isSameAddress && left.lastShownId === lastShownId) return;
		leftRef.current = { openedId, lastShownId };

		if (openedRef.current) openedRef.current.scrollTop = 0;
		if (isSameAddress || isWide) return;

		if (openedId !== null) {
			window.scrollTo(0, 0);
			openedRef.current?.focus({ preventScroll: true });
			return;
		}

		window.scrollTo(0, listOffsetRef.current);
		const links = Array.from(listRef.current?.querySelectorAll("a") ?? []);
		const row = links.find((link) => link.pathname.endsWith(`/${left.openedId}`));
		(row ?? listRef.current)?.focus({ preventScroll: true });
	}, [openedId, lastShownId, isWide]);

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

	return { listRef, openedRef };
}

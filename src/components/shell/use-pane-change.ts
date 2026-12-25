"use client";

import { useLayoutEffect, useRef } from "react";
import { useIsWide } from "./use-is-wide";

/**
 * Moves between the list and the opened thing. When another thing opens, the opened pane starts at its
 * top. A phone shows one of the two, so there the page also starts at its top with the focus on the
 * opened pane, and going back returns the list to where it was, with the focus on the row that was
 * opened. Put the refs on the two panes.
 */
export function usePaneChange(openedId: string | null) {
	const listRef = useRef<HTMLElement>(null);
	const openedRef = useRef<HTMLDivElement>(null);
	const shownIdRef = useRef(openedId);
	const listOffsetRef = useRef(0);
	const isWide = useIsWide();
	const isListAlone = openedId === null && !isWide;

	// Layout effects, so that the page has moved before it paints.
	useLayoutEffect(() => {
		const leftId = shownIdRef.current;
		if (leftId === openedId) return;
		shownIdRef.current = openedId;

		if (openedRef.current) openedRef.current.scrollTop = 0;
		if (isWide) return;

		if (openedId !== null) {
			window.scrollTo(0, 0);
			openedRef.current?.focus({ preventScroll: true });
			return;
		}

		window.scrollTo(0, listOffsetRef.current);
		const links = Array.from(listRef.current?.querySelectorAll("a") ?? []);
		const row = links.find((link) => link.pathname.endsWith(`/${leftId}`));
		(row ?? listRef.current)?.focus({ preventScroll: true });
	}, [openedId, isWide]);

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

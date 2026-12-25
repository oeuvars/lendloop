"use client";

import { useEffect, useRef } from "react";
import { LOGO } from "@/components/ui/constants";
import { useOpened } from "./use-opened-id";

/**
 * Names the browser tab after what is opened, while the address names it or is about to. `id` is the
 * segment under the section's layout. A page the person left stays in the document and must not name the
 * tab. A section they left keeps its segment, and there React takes the `title` of a hidden tree out of
 * the head.
 *
 * The browser shows the first `title` of the head. React puts a newly mounted one in front, and Next can
 * mount the one of the page's metadata after this one, so this one moves back in front when that happens.
 */
export function OpenedTitle({ id, children }: { id: string; children: string }) {
	const isAddressed = useOpened().openedId === id;
	const titleRef = useRef<HTMLTitleElement>(null);

	useEffect(() => {
		const own = titleRef.current;
		if (!isAddressed || !own) return;

		function moveToFront(element: HTMLTitleElement) {
			const first = document.head.querySelector("title");
			// React may have just taken it out, and moving it would put it back for good.
			if (element.isConnected && first !== element) first?.before(element);
		}

		const observer = new MutationObserver(() => moveToFront(own));
		observer.observe(document.head, { childList: true });
		moveToFront(own);

		return () => observer.disconnect();
	}, [isAddressed]);

	return isAddressed ? <title ref={titleRef}>{`${children} | ${LOGO.NAME}`}</title> : null;
}

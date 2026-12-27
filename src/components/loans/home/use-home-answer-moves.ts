"use client";

import { useRef } from "react";
import { loanBook } from "@/lib/loans";
import type { ToolRequests } from "@/lib/loans/home/types";
import type { AnswerMoves } from "../types";
import { HOME_FOCUS } from "./constants";

/**
 * Where the focus goes after an answer on Home: from a card to the next one that waits, and from there to
 * the headline, and from a row to its link. `areaRef` goes on an element around the page, because Next
 * keeps pages that were left in the document.
 */
export function useHomeAnswerMoves(cards: ToolRequests[]) {
	const areaRef = useRef<HTMLDivElement>(null);

	function focus(selector: string) {
		const element = areaRef.current?.querySelector<HTMLElement>(selector);
		if (!element) return;

		element.focus({ preventScroll: true });
		// Only a keyboard needs the page to follow. Under a pointer it stays where it is.
		if (element.matches(":focus-visible")) element.scrollIntoView({ block: "nearest" });
	}

	const moves: AnswerMoves = {
		focusAway(loan) {
			if (loan.status !== "requested") {
				focus(HOME_FOCUS.ROW_LINK.replace("{loanId}", loan.loanId));
				return;
			}

			const next = loanBook.nextHomeCard(cards, { after: loan.tool.toolId });
			focus(next ? HOME_FOCUS.CARD.replace("{toolId}", next.tool.toolId) : HOME_FOCUS.HEADLINE);
		},
	};

	return { areaRef, moves };
}

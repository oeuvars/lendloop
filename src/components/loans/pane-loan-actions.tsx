"use client";

import type { ReactNode } from "react";
import { useShowInstead } from "@/components/shell/use-opened-id";
import { usePaneFocus } from "@/components/shell/use-pane-focus";
import { loanBook } from "@/lib/loans";
import type { Id } from "../../../convex/_generated/dataModel";
import type { IncomingLoan } from "../../../shared/types";
import { LoanActions } from "./loan-actions";
import type { AnswerMoves } from "./types";

/**
 * `LoanActions` for the opened pane of a `SplitPane`. An answer often takes away what it was given on, so
 * this stands around the opened loan, where the question and the focus outlive it.
 */
export function PaneLoanActions({
	openedId,
	incoming = [],
	pathOf,
	children,
}: {
	openedId: string | null;
	/** The loans of the reader's tools. Left out where the reader is only a borrower. */
	incoming?: IncomingLoan[];
	/** The address of a loan in this section. */
	pathOf: (loanId: Id<"loans">) => string;
	children: ReactNode;
}) {
	const showInstead = useShowInstead();
	const { focusOpenedPane } = usePaneFocus();

	const moves: AnswerMoves = {
		focusAway: () => focusOpenedPane(),
		openAfter(loan, { answer }) {
			// An approved loan is what opens. A declined one gives way to the next request, if it was open.
			const next =
				answer === "approval"
					? loan
					: loan.loanId === openedId
						? loanBook.requestAfter(loan, { loans: incoming })
						: null;
			// Nothing happens when that loan is the opened one.
			if (next) showInstead(next.loanId, { path: pathOf(next.loanId) });
		},
	};

	return <LoanActions moves={moves}>{children}</LoanActions>;
}

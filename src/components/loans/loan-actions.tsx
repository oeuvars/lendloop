"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import type { BorrowedLoan, IncomingLoan } from "../../../shared/types";
import { reportOutcome } from "./report-outcome";
import type { AnswerMoves } from "./types";
import { useCancellation, useLenderMutations } from "./use-loan-mutations";

/**
 * What a person can do about a loan. The `button` of `askToDecline` is the one that was pressed. It gets
 * the focus back when the question closes, if it is still there.
 */
const LoanActionsContext = createContext<{
	approve: (loan: IncomingLoan) => void;
	askToDecline: (loan: IncomingLoan, button: HTMLElement) => void;
	markReturned: (loan: IncomingLoan) => void;
	cancel: (loan: BorrowedLoan) => void;
} | null>(null);

/** The actions of the `LoanActions` around the caller. */
export function useLoanActions() {
	const actions = useContext(LoanActionsContext);
	if (!actions) throw new Error("useLoanActions needs a LoanActions above it.");

	return actions;
}

/**
 * Carries out what a person does about a loan, and asks before a decline. It stands around what shows the
 * loan, so that the question outlives the buttons, and `moves` says where the person goes from there. It
 * adds no element around `children`.
 */
export function LoanActions({ moves, children }: { moves: AnswerMoves; children: ReactNode }) {
	const lender = useLenderMutations();
	const cancelLoan = useCancellation();
	/** The decline last asked about. It stays after the dialog closes, so its words do not vanish as it fades. */
	const [question, setQuestion] = useState<{ loan: IncomingLoan; button: HTMLElement } | null>(null);
	const [isAsking, setIsAsking] = useState(false);
	const wasAskingRef = useRef(false);

	// The dialog has no trigger of its own, so nothing gives the focus back when it closes. It holds the
	// focus while it is open, which is why this waits until it is not.
	useEffect(() => {
		const hasJustClosed = wasAskingRef.current && !isAsking;
		wasAskingRef.current = isAsking;
		if (!hasJustClosed || !question) return;

		// A decline has taken the button out of the document or hidden it by now, and then it takes no focus.
		question.button.focus();
		if (document.activeElement !== question.button) moves.focusAway(question.loan);
	}, [isAsking, question, moves]);

	function approve(loan: IncomingLoan) {
		moves.focusAway(loan);
		moves.openAfter?.(loan, { answer: "approval" });
		void reportOutcome({
			change: lender.approve({ loanId: loan.loanId }),
			done: `Request approved. ${neighborNames.describe(loan.borrower)} gets an email.`,
			failed: "The request was not approved.",
		});
	}

	function askToDecline(loan: IncomingLoan, button: HTMLElement) {
		setQuestion({ loan, button });
		setIsAsking(true);
	}

	// Returns nothing, so the dialog closes at once, and a refusal arrives as a toast.
	function decline(loan: IncomingLoan) {
		moves.openAfter?.(loan, { answer: "decline" });
		void reportOutcome({
			change: lender.decline({ loanId: loan.loanId }),
			done: `Request declined. ${neighborNames.describe(loan.borrower)} gets an email.`,
			failed: "The request was not declined.",
		});
	}

	function markReturned(loan: IncomingLoan) {
		moves.focusAway(loan);
		void reportOutcome({
			change: lender.markReturned({ loanId: loan.loanId }),
			done: `${loan.tool.name} marked returned. ${neighborNames.describe(loan.borrower)} gets an email.`,
			failed: "The tool was not marked returned.",
		});
	}

	function cancel(loan: BorrowedLoan) {
		moves.focusAway(loan);
		void reportOutcome({
			change: cancelLoan({ loanId: loan.loanId }),
			...loanBook.cancellationWords(loan),
		});
	}

	function describeQuestion({ loan }: { loan: IncomingLoan }) {
		const borrower = neighborNames.describe(loan.borrower);

		return {
			title: `Decline the request from ${borrower}?`,
			description: `The request is for your ${loan.tool.name}. ${borrower} gets an email saying no, and you cannot undo it.`,
		};
	}

	return (
		<LoanActionsContext value={{ approve, askToDecline, markReturned, cancel }}>
			{children}
			{question && (
				<ConfirmDialog
					isOpen={isAsking}
					onOpenChange={setIsAsking}
					{...describeQuestion(question)}
					confirmLabel="Decline request"
					cancelLabel="Keep request"
					confirmVariant="destructive-solid"
					onConfirm={() => decline(question.loan)}
					className="wrap-anywhere"
				/>
			)}
		</LoanActionsContext>
	);
}

"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useShowInstead } from "@/components/shell/use-opened-id";
import { usePaneFocus } from "@/components/shell/use-pane-focus";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { loanBook } from "@/lib/loans";
import { neighborNames } from "@/lib/neighbors";
import type { Id } from "../../../convex/_generated/dataModel";
import type { BorrowedLoan, IncomingLoan } from "../../../shared/types";
import { reportOutcome } from "./report-outcome";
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
 * Carries out what a person does about the opened loan, and asks before a decline. An answer often takes
 * away what it was given on, so this stands around the opened loan, where the question and the focus
 * outlive it. It adds no element around `children`.
 */
export function LoanActions({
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

		// A decline has taken the button out of the document by now.
		if (question.button.isConnected) question.button.focus();
		else focusOpenedPane();
	}, [isAsking, question, focusOpenedPane]);

	function approve(loan: IncomingLoan) {
		focusOpenedPane();
		// Nothing happens when the loan is the opened one.
		showInstead(loan.loanId, { path: pathOf(loan.loanId) });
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
		const next = loan.loanId === openedId ? loanBook.requestAfter(loan, { loans: incoming }) : null;
		if (next) showInstead(next.loanId, { path: pathOf(next.loanId) });
		void reportOutcome({
			change: lender.decline({ loanId: loan.loanId }),
			done: `Request declined. ${neighborNames.describe(loan.borrower)} gets an email.`,
			failed: "The request was not declined.",
		});
	}

	function markReturned(loan: IncomingLoan) {
		focusOpenedPane();
		void reportOutcome({
			change: lender.markReturned({ loanId: loan.loanId }),
			done: `${loan.tool.name} marked returned. ${neighborNames.describe(loan.borrower)} gets an email.`,
			failed: "The tool was not marked returned.",
		});
	}

	function cancel(loan: BorrowedLoan) {
		const isApproved = loan.status === "approved";

		focusOpenedPane();
		void reportOutcome({
			change: cancelLoan({ loanId: loan.loanId }),
			done: `${isApproved ? "Loan" : "Request"} cancelled. ${neighborNames.describe(loan.lender)} gets an email.`,
			failed: `The ${isApproved ? "loan" : "request"} was not cancelled.`,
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

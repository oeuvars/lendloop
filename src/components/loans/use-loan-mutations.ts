"use client";

import type { OptimisticLocalStore } from "convex/browser";
import { useMutation } from "convex/react";
import { loanBook } from "@/lib/loans";
import { api } from "../../../convex/_generated/api";
import type { IncomingLoan } from "../../../shared/types";

function rewriteIncoming({
	store,
	rewrite,
}: {
	store: OptimisticLocalStore;
	rewrite: (loans: IncomingLoan[]) => IncomingLoan[];
}) {
	const loans = store.getQuery(api.loans.incoming, {});
	if (loans) store.setQuery(api.loans.incoming, {}, rewrite(loans));
}

/** The borrower's cancellation, shown before the server answers. */
export function useCancellation() {
	return useMutation(api.loans.cancel).withOptimisticUpdate((store, { loanId }) => {
		const loans = store.getQuery(api.loans.mine, {});
		if (loans) store.setQuery(api.loans.mine, {}, loanBook.withCancellation({ loans, loanId }));
	});
}

/** The lender's three answers, each shown before the server answers. */
export function useLenderMutations() {
	const approve = useMutation(api.loans.approve).withOptimisticUpdate((store, { loanId }) => {
		rewriteIncoming({ store, rewrite: (loans) => loanBook.withApproval({ loans, loanId }) });
	});
	const decline = useMutation(api.loans.decline).withOptimisticUpdate((store, { loanId }) => {
		rewriteIncoming({ store, rewrite: (loans) => loanBook.withDecline({ loans, loanId }) });
	});
	const markReturned = useMutation(api.loans.markReturned).withOptimisticUpdate((store, { loanId }) => {
		rewriteIncoming({ store, rewrite: (loans) => loanBook.withReturn({ loans, loanId }) });
	});

	return { approve, decline, markReturned };
}

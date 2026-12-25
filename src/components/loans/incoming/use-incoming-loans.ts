"use client";

import { useQuery } from "convex/react";
import { useDates } from "@/components/shell/use-dates";
import { loanBook } from "@/lib/loans";
import { api } from "../../../../convex/_generated/api";

/** The requests for the person's tools and the list made of them, or undefined while they load. */
export function useIncomingLoans() {
	const loans = useQuery(api.loans.incoming);
	const dates = useDates();
	if (!loans) return undefined;

	return { loans, queue: loanBook.incomingQueue({ loans, dates }) };
}

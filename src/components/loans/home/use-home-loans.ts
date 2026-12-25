"use client";

import { useQuery } from "convex/react";
import { useDates } from "@/components/shell/use-dates";
import { loanBook } from "@/lib/loans";
import { api } from "../../../../convex/_generated/api";

/** Both sides of the person's loans and the list Home makes of them, or undefined while they load. */
export function useHomeLoans() {
	const incoming = useQuery(api.loans.incoming);
	const borrowed = useQuery(api.loans.mine);
	const dates = useDates();
	if (!incoming || !borrowed) return undefined;

	return { incoming, borrowed, queue: loanBook.homeQueue({ incoming, borrowed, dates }) };
}

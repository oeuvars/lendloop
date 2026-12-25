"use client";

import { useQuery } from "convex/react";
import { useDates } from "@/components/shell/use-dates";
import { loanBook } from "@/lib/loans";
import { api } from "../../../../convex/_generated/api";

/** The requests the person sent and the list made of them, or undefined while they load. */
export function useRequests() {
	const loans = useQuery(api.loans.mine);
	const dates = useDates();
	if (!loans) return undefined;

	return { loans, queue: loanBook.requestQueue({ loans, dates }) };
}

"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

/** The person's listings and the loans that say where each one is. Undefined until both are here. */
export function useListings() {
	const listings = useQuery(api.tools.mine);
	const loans = useQuery(api.loans.incoming);

	return listings && loans ? { listings, loans } : undefined;
}

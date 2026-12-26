"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

/**
 * The person's listings, the loans that say where each one is, and whether a form can take a picture.
 * Undefined until all of them are here.
 */
export function useListings() {
	const listings = useQuery(api.tools.mine);
	const loans = useQuery(api.loans.incoming);
	const canAddPicture = useQuery(api.photos.isAvailable);

	return listings && loans && canAddPicture !== undefined ? { listings, loans, canAddPicture } : undefined;
}

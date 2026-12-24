import { preloadQuery } from "convex/nextjs";
import { cacheLife } from "next/cache";
import { api } from "../../../convex/_generated/api";
import { CATALOG_FETCH } from "./constants";
import type { PreloadedCatalog } from "./types";

/**
 * Cached on the server, so the list is part of the prerendered HTML. A failed read is cached
 * for the same span, because a shorter one would take the page out of the prerender.
 */
async function preloadListed(): Promise<PreloadedCatalog | null> {
	"use cache";
	// Revalidates each minute and expires after an hour, long enough to be prerendered.
	cacheLife("minutes");

	let timer: ReturnType<typeof setTimeout> | undefined;
	try {
		return await Promise.race([
			preloadQuery(api.catalog.listed),
			new Promise<null>((resolve) => {
				timer = setTimeout(resolve, CATALOG_FETCH.TIMEOUT_MS, null);
			}),
		]);
	} catch (error) {
		console.error("The public catalog could not be read.", error);
		return null;
	} finally {
		clearTimeout(timer);
	}
}

/** The public side of the board. */
export class Catalog {
	/** Every listed tool an anonymous visitor may see, or null when Convex cannot be reached. */
	async listedTools() {
		return preloadListed();
	}
}

export const catalog = new Catalog();

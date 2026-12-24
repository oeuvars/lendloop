"use client";

import { usePreloadedQuery, useQuery } from "convex/react";
import { createContext, useContext, type ReactNode } from "react";
import { api } from "../../../convex/_generated/api";
import type { PublicTool } from "../../../shared/types";
import type { PreloadedCatalog } from "@/lib/catalog/types";

const ListedToolsContext = createContext<PublicTool[] | null>(null);

/** The listed tools, kept live. Null when the server could not read them and the browser has no answer yet. */
export function useListedTools() {
	return useContext(ListedToolsContext);
}

/** Starts from the list the server read. */
function PreloadedSubscription({ preloaded, children }: { preloaded: PreloadedCatalog; children: ReactNode }) {
	return <ListedToolsContext value={usePreloadedQuery(preloaded)}>{children}</ListedToolsContext>;
}

/** Asks from the browser when the server could not read the list, so a failed prerender recovers. */
function BrowserSubscription({ children }: { children: ReactNode }) {
	return <ListedToolsContext value={useQuery(api.catalog.listed) ?? null}>{children}</ListedToolsContext>;
}

/** Holds the one subscription the homepage's live parts read. */
export function ListedToolsProvider({
	preloaded,
	children,
}: {
	preloaded: PreloadedCatalog | null;
	children: ReactNode;
}) {
	return preloaded ? (
		<PreloadedSubscription preloaded={preloaded}>{children}</PreloadedSubscription>
	) : (
		<BrowserSubscription>{children}</BrowserSubscription>
	);
}

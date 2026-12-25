"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { ToolSummary } from "../../../shared/types";

const ListedToolsContext = createContext<{
	/** The rows the list has loaded, in its order. Undefined until its first page is there. */
	listed: ToolSummary[] | undefined;
	hold: (listed: ToolSummary[] | undefined) => void;
} | null>(null);

/**
 * Keeps what the list of tools has loaded where the opened pane can read it, so that both work from one
 * subscription. Two paginated queries would keep their own pages and could disagree.
 */
export function ListedToolsProvider({ children }: { children: ReactNode }) {
	const [listed, hold] = useState<ToolSummary[]>();

	return <ListedToolsContext value={{ listed, hold }}>{children}</ListedToolsContext>;
}

export function useListedTools() {
	const context = useContext(ListedToolsContext);
	if (!context) throw new Error("useListedTools needs a ListedToolsProvider above it.");

	return context;
}

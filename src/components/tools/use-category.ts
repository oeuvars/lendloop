"use client";

import { useSearchParams } from "next/navigation";
import { tools } from "@/lib/tools";
import { TOOL_BROWSE } from "@/lib/tools/constants";

/** The category the address narrows the tools to, undefined for all of them. */
export function useCategory() {
	return tools.categoryFrom(useSearchParams()?.get(TOOL_BROWSE.CATEGORY_PARAM) ?? null);
}

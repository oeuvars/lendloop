"use client";

import { useSearchParams } from "next/navigation";
import { FilterChips } from "@/components/ui/filter-chips";
import { CATEGORY_DISPLAY } from "@/lib/catalog/constants";
import { tools } from "@/lib/tools";
import { TOOL_BROWSE } from "@/lib/tools/constants";
import { TOOL } from "../../../shared/constants";
import { ToolList } from "./tool-list";

/** The category filter and the tools it leaves. */
export function ToolBrowser() {
	const category = tools.categoryFrom(useSearchParams()?.get(TOOL_BROWSE.CATEGORY_PARAM) ?? null);
	const filters = [
		{ href: tools.browsePath(), label: TOOL_BROWSE.ALL_LABEL, isSelected: !category },
		...TOOL.CATEGORIES.map((option) => ({
			href: tools.browsePath(option),
			label: CATEGORY_DISPLAY.NAMES[option],
			isSelected: option === category,
		})),
	];

	return (
		<>
			<FilterChips items={filters} className="mt-8" />
			<ToolList key={category ?? TOOL_BROWSE.ALL_LABEL} category={category} />
		</>
	);
}

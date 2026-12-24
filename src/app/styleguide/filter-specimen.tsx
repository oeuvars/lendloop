"use client";

import { useState } from "react";
import { FilterChips } from "@/components/ui/filter-chips";
import { SAMPLE_FILTER } from "./constants";
import { LinkGuard } from "./link-guard";

/** The category filter, with the choice held here instead of in the URL. */
export function FilterSpecimen() {
	const [selected, setSelected] = useState<string>(SAMPLE_FILTER.ALL_HREF);

	return (
		<LinkGuard onFollow={setSelected}>
			<FilterChips items={SAMPLE_FILTER.CHOICES.map((choice) => ({ ...choice, isSelected: choice.href === selected }))} />
		</LinkGuard>
	);
}

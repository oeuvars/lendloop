"use client";

import { useId } from "react";
import { CategoryTiles } from "@/components/listings/category-tiles";
import { Subheading } from "@/components/ui/heading";
import { HOME_WORDS } from "./constants";

/** The question what the person could lend, with a way into the form for each category. */
export function LendOffer() {
	const titleId = useId();

	return (
		<section data-slot="lend-offer" aria-labelledby={titleId} className="min-w-0 px-6 py-8 pane-wide:px-10 pane-wide:py-9">
			<Subheading id={titleId} className="text-title">
				{HOME_WORDS.LEND_TITLE}
			</Subheading>
			<CategoryTiles className="mt-6" />
			<p className="mt-6 max-w-128 text-pretty text-body text-ink-muted">{HOME_WORDS.LEND_NOTE}</p>
		</section>
	);
}
